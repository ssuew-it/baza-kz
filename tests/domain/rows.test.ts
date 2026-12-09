import { describe, expect, it } from "vitest";
import { cellUpdates, columnLetter, findRowById, findRowByName, renameCascadeRows, toRow } from "@/lib/domain/rows";

describe("toRow", () => {
  it("places values under the sheet's current header order", () => {
    const header = ["Nazwa", "ID", "Długoterminowa", "Uczący się"];
    expect(toRow("firmy", { id: "F-0001", name: "Orlen", longTerm: true, learners: ["A", "B"] }, header)).toEqual([
      "Orlen",
      "F-0001",
      true,
      "A, B",
    ]);
  });
  it("leaves unknown and missing columns empty", () => {
    expect(toRow("firmy", { name: "Orlen" }, ["Nazwa", "Moja kolumna", "Branża"])).toEqual(["Orlen", "", ""]);
  });
  it("writes false booleans as FALSE", () => {
    expect(toRow("projekty", { acronym: "JWK26", archived: false }, ["Akronim", "Zarchiwizowana"])).toEqual(["JWK26", false]);
  });
});

describe("cellUpdates", () => {
  const header = ["ID", "Nazwa", "Moja kolumna", "Telefon", "Długoterminowa"];
  it("updates only the cells of keys present, leaving hand-made columns untouched", () => {
    expect(cellUpdates("firmy", header, 7, { name: "Orlen SA", longTerm: false })).toEqual([
      { range: "'Firmy'!B7", value: "Orlen SA" },
      { range: "'Firmy'!E7", value: false },
    ]);
  });
  it("keeps phone numbers as plain strings", () => {
    expect(cellUpdates("firmy", header, 2, { phone: "+48 600 100 200" })).toEqual([
      { range: "'Firmy'!D2", value: "+48 600 100 200" },
    ]);
  });
  it("skips keys whose column is missing from the sheet", () => {
    expect(cellUpdates("firmy", header, 2, { website: "https://x.pl" })).toEqual([]);
  });
});

describe("findRowById", () => {
  it("returns the 1-based sheet row of the id", () => {
    expect(findRowById(["ID", "F-0001", "", "F-0003"], "F-0003")).toBe(4);
  });
  it("returns null when missing or empty id", () => {
    expect(findRowById(["ID", "F-0001"], "F-0009")).toBeNull();
    expect(findRowById(["ID", ""], "")).toBeNull();
  });
});

describe("findRowByName", () => {
  it("matches the normalized name", () => {
    expect(findRowByName(["Nazwa", "Orlen", "  firma bez id "], "Firma Bez ID")).toBe(3);
  });
});

describe("renameCascadeRows", () => {
  it("finds contact rows of the renamed company, ignoring case and spaces", () => {
    expect(renameCascadeRows(["Firma", "Orlen", " orlen ", "Inna"], "ORLEN")).toEqual([2, 3]);
  });
});

describe("columnLetter", () => {
  it("converts 0-based indexes to A1 letters", () => {
    expect(columnLetter(0)).toBe("A");
    expect(columnLetter(25)).toBe("Z");
    expect(columnLetter(26)).toBe("AA");
  });
});
