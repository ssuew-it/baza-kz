import { describe, expect, it } from "vitest";
import { parseLog, warsawDay } from "@/lib/reveal";

const now = new Date("2026-12-09T23:30:00Z"); // 00:30 on 10 Dec in Warsaw

describe("warsawDay", () => {
  it("uses the Europe/Warsaw calendar day", () => {
    expect(warsawDay(now)).toBe("2026-12-10");
    expect(warsawDay(new Date("2026-07-01T21:59:00Z"))).toBe("2026-07-01"); // summer time, 23:59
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
