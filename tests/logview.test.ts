import { describe, expect, it } from "vitest";
import { describeObject, filterLog, logActions, revealsTodayByUser } from "@/lib/logview";
import type { LogEntry } from "@/lib/sheets/schema";

const e = (iso: string, email: string, action: string, object = "F-0001"): LogEntry => ({ time: new Date(iso), email, action, object });

const log: LogEntry[] = [
  e("2026-12-08T10:00:00Z", "ala@samorzad.ue.wroc.pl", "odsloniecie_kontaktu"),
  e("2026-12-08T23:30:00Z", "Ala@samorzad.ue.wroc.pl", "odsloniecie_kontaktu"), // 9 Dec 00:30 in Warsaw
  e("2026-12-09T09:00:00Z", "ola@samorzad.ue.wroc.pl", "zapis_firmy", "F-0002"),
  e("2026-12-09T10:00:00Z", "ola@samorzad.ue.wroc.pl", "odsloniecie_kontaktu"),
  e("2026-12-09T11:00:00Z", "ala@samorzad.ue.wroc.pl", "odsloniecie_kontaktu"),
];

describe("filterLog", () => {
  it("returns newest first and caps the result", () => {
    const out = filterLog(log, {}, 2);
    expect(out.map((x) => x.time.toISOString())).toEqual(["2026-12-09T11:00:00.000Z", "2026-12-09T10:00:00.000Z"]);
  });

  it("filters by email case-insensitively and by substring", () => {
    expect(filterLog(log, { email: "ALA" })).toHaveLength(3);
  });

  it("filters by exact action", () => {
    expect(filterLog(log, { action: "zapis_firmy" }).map((x) => x.object)).toEqual(["F-0002"]);
  });

  it("filters by Warsaw calendar days, inclusive", () => {
    expect(filterLog(log, { from: "2026-12-09", to: "2026-12-09" })).toHaveLength(4);
    expect(filterLog(log, { to: "2026-12-08" })).toHaveLength(1);
  });

  it("ignores malformed dates instead of hiding everything", () => {
    expect(filterLog(log, { from: "wczoraj" })).toHaveLength(5);
  });
});

describe("revealsTodayByUser", () => {
  it("counts today's reveals per lower-cased user, most first", () => {
    expect(revealsTodayByUser(log, new Date("2026-12-09T12:00:00Z"))).toEqual([
      { email: "ala@samorzad.ue.wroc.pl", count: 2 },
      { email: "ola@samorzad.ue.wroc.pl", count: 1 },
    ]);
  });
});

describe("logActions", () => {
  it("lists distinct actions alphabetically", () => {
    expect(logActions(log)).toEqual(["odsloniecie_kontaktu", "zapis_firmy"]);
  });
});

describe("describeObject", () => {
  it("strips the reveal nonce and names a known id", () => {
    const names = new Map([["F-0001", "Bank Pekao"]]);
    expect(describeObject("F-0001 #a1b2c3", names)).toBe("Bank Pekao (F-0001)");
    expect(describeObject("F-0001 (edycja)", names)).toBe("Bank Pekao (F-0001) (edycja)");
    expect(describeObject("K-0099", names)).toBe("K-0099");
  });
});
