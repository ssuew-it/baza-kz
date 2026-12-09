import { describe, expect, it } from "vitest";
import { columnLetter, findRowById, findRowByName, mergeRow, renameCascadeRows, toRow } from "@/lib/domain/rows";

describe("toRow", () => {
  it("places values under the sheet's current header order", () => {
    const header = ["Nazwa", "ID", "Długoterminowa", "Uczący się"];
    expect(toRow("firmy", { id: "F-0001", name: "Orlen", longTerm: true, learners: ["A", "B"] }, header)).toEqual([
      "Orlen",
      "F-0001",
      "TRUE",
      "A, B",
    ]);
  });
  it("leaves unknown and missing columns empty", () => {
    expect(toRow("firmy", { name: "Orlen" }, ["Nazwa", "Moja kolumna", "Branża"])).toEqual(["Orlen", "", ""]);
  });
  it("writes false booleans as FALSE", () => {
    expect(toRow("projekty", { acronym: "JWK26", archived: false }, ["Akronim", "Zarchiwizowana"])).toEqual(["JWK26", "FALSE"]);
  });
});

describe("mergeRow", () => {
  const header = ["ID", "Nazwa", "Moja kolumna", "Branża"];
  it("keeps values in columns the app does not manage", () => {
    expect(mergeRow("firmy", ["F-0001", "Orlen", "notatka Zuzi", "paliwa"], { name: "Orlen SA" }, header)).toEqual([
      "F-0001",
      "Orlen SA",
      "notatka Zuzi",
      "paliwa",
    ]);
  });
  it("only overwrites keys present in the update", () => {
    expect(mergeRow("firmy", ["F-0001", "Orlen", "", "paliwa"], { industry: "" }, header)).toEqual(["F-0001", "Orlen", "", ""]);
  });
  it("pads short existing rows to the header length", () => {
    expect(mergeRow("firmy", ["F-0001"], { industry: "IT" }, header)).toEqual(["F-0001", "", "", "IT"]);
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
