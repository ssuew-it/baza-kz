import { describe, expect, it } from "vitest";
import { fixture as s } from "../fixtures/snapshot";
import {
  activeCompanies,
  companyByRef,
  companyHistory,
  companyRef,
  latestStatuses,
  longTermCompanies,
  orphans,
  searchCompanies,
} from "@/lib/domain/queries";
import { nextId, normName } from "@/lib/domain/ids";

const orlen = s.companies[0];

describe("companyHistory", () => {
  it("matches contacts by normalized company name", () => {
    expect(companyHistory(s, orlen).map((c) => c.id)).toContain("K-0001");
  });
  it("sorts by date descending with empty dates last", () => {
    expect(companyHistory(s, orlen).map((c) => c.id)).toEqual(["K-0002", "K-0001", "K-0003"]);
  });
});

describe("latestStatuses", () => {
  it("returns statuses of the most recent contacts", () => {
    expect(latestStatuses(s, orlen, 2)).toEqual(["Brak odpowiedzi", "Udana współpraca"]);
  });
});

describe("searchCompanies", () => {
  it("finds companies by project acronym, case-insensitive", () => {
    const names = searchCompanies(s, "jwk26").map((c) => c.name);
    expect(names).toEqual(["ORLEN S.A."]);
  });
  it("finds by industry", () => {
    expect(searchCompanies(s, "gastro").map((c) => c.name)).toEqual(["Firma Bez ID"]);
  });
  it("returns all active companies alphabetically for empty query", () => {
    expect(searchCompanies(s, "  ").map((c) => c.name)).toEqual(["Bank Długi", "Firma Bez ID", "ORLEN S.A."]);
  });
  it("never returns archived companies", () => {
    expect(searchCompanies(s, "stara")).toEqual([]);
  });
});

describe("activeCompanies / longTermCompanies", () => {
  it("excludes archived", () => {
    expect(activeCompanies(s).map((c) => c.id)).not.toContain("F-0003");
  });
  it("lists only long-term companies", () => {
    expect(longTermCompanies(s).map((c) => c.name)).toEqual(["Bank Długi"]);
  });
});

describe("orphans", () => {
  it("reports contacts pointing at a missing project or company", () => {
    expect(orphans(s)).toEqual([
      { contactId: "K-0004", reason: "projekt", value: "XX99" },
      { contactId: "K-0006", reason: "firma", value: "Nieistniejąca" },
    ]);
  });
});

describe("company refs", () => {
  it("uses ID when present", () => {
    expect(companyRef(orlen)).toBe("F-0001");
    expect(companyByRef(s, "F-0001")?.name).toBe("ORLEN S.A.");
  });
  it("falls back to an encoded name for rows without ID", () => {
    const ref = companyRef(s.companies[1]);
    expect(ref).toBe("n:" + encodeURIComponent("Firma Bez ID"));
    expect(companyByRef(s, ref)?.name).toBe("Firma Bez ID");
  });
  it("returns undefined for unknown refs", () => {
    expect(companyByRef(s, "F-9999")).toBeUndefined();
    expect(companyByRef(s, "n:%E0%A4%A")).toBeUndefined();
  });
});

describe("ids", () => {
  it("nextId continues after the highest existing number", () => {
    expect(nextId("F", ["F-0001", "F-0009", ""])).toBe("F-0010");
    expect(nextId("K", [])).toBe("K-0001");
    expect(nextId("F", ["F-0002", "K-0099", "garbage"])).toBe("F-0003");
  });
  it("normName lowercases, trims and collapses spaces", () => {
    expect(normName("  ORLEN   S.A. ")).toBe("orlen s.a.");
  });
});
