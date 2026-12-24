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
    expect(searchCompanies(s, "  ").map((c) => c.name)).toEqual(["Firma Bez ID", "ORLEN S.A."]);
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

import { contactByRef, contactRef } from "@/lib/domain/queries";
import type { Contact } from "@/lib/sheets/schema";

describe("contact refs for rows without ID", () => {
  const manual: Contact = { ...s.contacts[1], id: "", rowNumber: 9, company: "ORLEN S.A.", project: "DA26", date: "2026-10-01" };
  const other: Contact = { ...manual, rowNumber: 10, project: "TWE26" };

  it("uses the ID when present", () => {
    expect(contactRef(s.contacts[0])).toBe("K-0001");
    expect(contactByRef(s.contacts, "K-0001")?.id).toBe("K-0001");
  });

  it("builds a ref from row number and content for ID-less rows", () => {
    expect(contactRef(manual)).toMatch(/^r9-[a-z0-9]+$/);
    expect(contactByRef([manual, other], contactRef(manual))).toBe(manual);
  });

  it("still finds the row after a manual sort moved it", () => {
    const ref = contactRef(manual);
    const moved = { ...manual, rowNumber: 3 };
    expect(contactByRef([other, moved], ref)).toBe(moved);
  });

  it("refuses when no row has the same content", () => {
    const ref = contactRef(manual);
    expect(contactByRef([other], ref)).toBeUndefined();
  });
});

import { duplicateIds } from "@/lib/domain/queries";

describe("duplicateIds", () => {
  it("reports IDs used by more than one row (copy-pasted rows)", () => {
    const dup = { ...s, companies: [...s.companies, { ...s.companies[0], rowNumber: 20, name: "Kopia" }], contacts: [...s.contacts, { ...s.contacts[0], rowNumber: 30 }] };
    expect(duplicateIds(dup)).toEqual([
      { id: "F-0001", tab: "Firmy", rows: [2, 20] },
      { id: "K-0001", tab: "Kontakty", rows: [2, 30] },
    ]);
  });
  it("returns nothing for a clean sheet", () => {
    expect(duplicateIds(s)).toEqual([]);
  });
});

describe("companyByRef with special characters", () => {
  const pct = { ...s, companies: [...s.companies, { ...s.companies[1], rowNumber: 40, name: "100% Bio" }] };
  it("finds an ID-less company whose name contains % whether or not the router already decoded the param", () => {
    const ref = companyRef(pct.companies.at(-1)!);
    expect(companyByRef(pct, ref)?.name).toBe("100% Bio");
    expect(companyByRef(pct, decodeURIComponent(ref))?.name).toBe("100% Bio");
  });
});

import { projectCompanyCount } from "@/lib/domain/queries";

describe("projectCompanyCount", () => {
  it("counts each company once, whatever the letter case", () => {
    const [k] = s.contacts;
    const contacts = [{ ...k, company: "A", project: "X26" }, { ...k, company: "a ", project: "x26" }, { ...k, company: "B", project: "X26" }];
    expect(projectCompanyCount({ ...s, contacts }, "x26")).toBe(2);
    expect(projectCompanyCount({ ...s, contacts }, "Y26")).toBe(0);
  });
});
