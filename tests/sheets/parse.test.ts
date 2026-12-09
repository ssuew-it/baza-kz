import { describe, expect, it } from "vitest";
import {
  parseAccess,
  parseCompanies,
  parseStatus,
  parseTable,
} from "@/lib/sheets/parse";

describe("parseTable", () => {
  it("maps columns by header name regardless of column order", () => {
    const rows = parseTable(
      [
        ["Nazwa", "ID", "Branża"],
        ["Orlen", "F-0001", "paliwa"],
      ],
      "firmy",
    );
    expect(rows[0]).toMatchObject({ id: "F-0001", name: "Orlen", industry: "paliwa" });
  });

  it("skips fully empty rows and keeps the sheet row number", () => {
    const rows = parseTable(
      [
        ["ID", "Nazwa"],
        ["F-0001", "A"],
        ["", "  ", ""],
        ["F-0002", "B"],
      ],
      "firmy",
    );
    expect(rows).toHaveLength(2);
    expect(rows[0].__row).toBe("2");
    expect(rows[1].__row).toBe("4");
  });

  it("trims cell values", () => {
    const rows = parseTable([["Nazwa"], ["  Orlen  "]], "firmy");
    expect(rows[0].name).toBe("Orlen");
  });

  it("returns empty list for a sheet with no rows", () => {
    expect(parseTable([], "firmy")).toEqual([]);
  });
});

describe("parseStatus", () => {
  it("accepts a plain hyphen instead of an en dash", () => {
    expect(parseStatus("Zainteresowany - nie na teraz")).toBe("Zainteresowany – nie na teraz");
  });
  it("is case-insensitive", () => {
    expect(parseStatus("bardzo NIE zainteresowany")).toBe("BARDZO nie zainteresowany");
  });
  it("collapses extra whitespace", () => {
    expect(parseStatus("  Udana   współpraca ")).toBe("Udana współpraca");
  });
  it("returns null for unknown text", () => {
    expect(parseStatus("cokolwiek")).toBeNull();
    expect(parseStatus("")).toBeNull();
  });
});

describe("parseCompanies", () => {
  const header = ["ID", "Nazwa", "Uczący się", "Długoterminowa", "Zarchiwizowana"];

  it("splits learners by comma and trims them", () => {
    const [c] = parseCompanies([header, ["F-0001", "Orlen", "Ania Nowak, Jan Kowalski ", "", ""]]);
    expect(c.learners).toEqual(["Ania Nowak", "Jan Kowalski"]);
  });

  it("parses boolean checkbox values", () => {
    const [c] = parseCompanies([header, ["F-0001", "Orlen", "", "TRUE", "FALSE"]]);
    expect(c.longTerm).toBe(true);
    expect(c.archived).toBe(false);
  });

  it("keeps a manually added row without ID", () => {
    const [c] = parseCompanies([header, ["", "Firma Bez ID", "", "", ""]]);
    expect(c.id).toBe("");
    expect(c.name).toBe("Firma Bez ID");
    expect(c.rowNumber).toBe(2);
  });

  it("skips rows without a company name", () => {
    expect(parseCompanies([header, ["F-0009", "", "", "", ""]])).toEqual([]);
  });
});

describe("parseAccess", () => {
  it("normalizes role and email", () => {
    const access = parseAccess([
      ["Mail", "Rola", "Uwagi"],
      ["Ania@Samorzad.UE.wroc.pl ", "Edytor ", ""],
    ]);
    expect(access).toEqual([{ email: "ania@samorzad.ue.wroc.pl", role: "edytor" }]);
  });

  it("keeps blocked accounts", () => {
    expect(parseAccess([["Mail", "Rola"], ["Byly@samorzad.ue.wroc.pl", "Zablokowany"]])).toEqual([
      { email: "byly@samorzad.ue.wroc.pl", role: "zablokowany" },
    ]);
  });

  it("drops rows with an unknown role", () => {
    expect(parseAccess([["Mail", "Rola"], ["x@samorzad.ue.wroc.pl", "szef"]])).toEqual([]);
  });
});

import { normalizeDate } from "@/lib/sheets/parse";

describe("normalizeDate", () => {
  it("keeps ISO dates", () => expect(normalizeDate("2026-03-05")).toBe("2026-03-05"));
  it("converts Polish dd.mm.yyyy", () => expect(normalizeDate("5.03.2026")).toBe("2026-03-05"));
  it("converts dd/mm/yyyy", () => expect(normalizeDate("05/03/2026")).toBe("2026-03-05"));
  it("leaves free text untouched", () => expect(normalizeDate("marzec 2026")).toBe("marzec 2026"));
});

describe("parseStatus dash variants", () => {
  it("ignores spacing around the dash", () => {
    expect(parseStatus("Zainteresowany–nie na teraz")).toBe("Zainteresowany – nie na teraz");
    expect(parseStatus("Zainteresowany  -  nie na teraz")).toBe("Zainteresowany – nie na teraz");
  });
  it("accepts the minus sign U+2212", () => {
    expect(parseStatus("Zainteresowany − nie na teraz")).toBe("Zainteresowany – nie na teraz");
  });
});
