import { describe, expect, it } from "vitest";
import { canReveal, countRevealsToday, parseLog, revealLimit, warsawDay } from "@/lib/reveal";
import type { LogEntry } from "@/lib/sheets/schema";

const now = new Date("2026-12-09T23:30:00Z"); // 00:30 on 10 Dec in Warsaw

const entry = (time: string, email = "ania@samorzad.ue.wroc.pl", action = "odsloniecie_kontaktu"): LogEntry => ({
  time: new Date(time),
  email,
  action,
  object: "F-0001",
});

describe("warsawDay", () => {
  it("uses the Europe/Warsaw calendar day", () => {
    expect(warsawDay(now)).toBe("2026-12-10");
    expect(warsawDay(new Date("2026-07-01T21:59:00Z"))).toBe("2026-07-01"); // summer time, 23:59
  });
});

describe("countRevealsToday", () => {
  it("counts only this user's reveals from the current Warsaw day", () => {
    const log = [
      entry("2026-12-09T23:10:00Z"), // 00:10 Warsaw, 10 Dec → today
      entry("2026-12-09T22:59:00Z"), // 23:59 Warsaw, 9 Dec → yesterday
      entry("2026-12-09T23:20:00Z", "ANIA@samorzad.ue.wroc.pl"), // same user, other case
      entry("2026-12-09T23:20:00Z", "jan@samorzad.ue.wroc.pl"),
      entry("2026-12-09T23:20:00Z", "ania@samorzad.ue.wroc.pl", "zapis_firmy"),
    ];
    expect(countRevealsToday(log, "Ania@samorzad.ue.wroc.pl", now)).toBe(2);
  });
});

describe("canReveal", () => {
  it("blocks viewers at the limit", () => {
    expect(canReveal({ role: "przegladajacy", used: 20, limit: 20 })).toBe(false);
    expect(canReveal({ role: "przegladajacy", used: 19, limit: 20 })).toBe(true);
  });
  it("never limits editors and admins", () => {
    expect(canReveal({ role: "edytor", used: 500, limit: 20 })).toBe(true);
    expect(canReveal({ role: "admin", used: 500, limit: 20 })).toBe(true);
  });
});

describe("revealLimit", () => {
  it("reads limit_odsloniec, defaulting to 20", () => {
    expect(revealLimit({ limit_odsloniec: "5" })).toBe(5);
    expect(revealLimit({})).toBe(20);
    expect(revealLimit({ limit_odsloniec: "abc" })).toBe(20);
  });
});

describe("parseLog", () => {
  it("parses rows of the _Dziennik tab and skips invalid timestamps", () => {
    const log = parseLog([
      ["Czas", "Mail", "Akcja", "Obiekt"],
      ["2026-12-09T23:10:00.000Z", "ania@samorzad.ue.wroc.pl", "odsloniecie_kontaktu", "F-0001"],
      ["nie-data", "x@samorzad.ue.wroc.pl", "odsloniecie_kontaktu", "F-0002"],
    ]);
    expect(log).toHaveLength(1);
    expect(log[0].time.toISOString()).toBe("2026-12-09T23:10:00.000Z");
  });
});

import { revealPosition } from "@/lib/reveal";

describe("revealPosition (append-then-count, safe under parallel requests)", () => {
  const mk = (n: number, nonce: string, email = "ania@samorzad.ue.wroc.pl"): LogEntry => ({
    time: new Date(`2026-12-09T23:${String(10 + n).padStart(2, "0")}:00Z`),
    email,
    action: "odsloniecie_kontaktu",
    object: `F-0001 #${nonce}`,
  });

  it("counts this user's reveals today up to and including the entry with the nonce", () => {
    const log = [mk(1, "a"), mk(2, "x", "jan@samorzad.ue.wroc.pl"), mk(3, "b"), mk(4, "c")];
    expect(revealPosition(log, "ania@samorzad.ue.wroc.pl", now, "b")).toBe(2);
  });

  it("gives parallel requests distinct positions, so only the first `limit` pass", () => {
    const log = Array.from({ length: 5 }, (_, i) => mk(i, `n${i}`));
    const positions = log.map((_, i) => revealPosition(log, "ania@samorzad.ue.wroc.pl", now, `n${i}`));
    expect(positions).toEqual([1, 2, 3, 4, 5]);
    expect(positions.filter((p) => p <= 3)).toHaveLength(3);
  });

  it("returns Infinity when the entry is missing (fail closed)", () => {
    expect(revealPosition([mk(1, "a")], "ania@samorzad.ue.wroc.pl", now, "zzz")).toBe(Number.POSITIVE_INFINITY);
  });
});
