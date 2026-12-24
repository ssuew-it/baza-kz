import { describe, expect, it } from "vitest";
import { fixture as s } from "../fixtures/snapshot";
import { filterTiles, toTiles } from "@/lib/domain/tiles";
import { searchCompanies } from "@/lib/domain/queries";

describe("toTiles", () => {
  const tiles = toTiles(s);

  it("builds one tile per active company with ref, statuses and projects", () => {
    const orlen = tiles.find((t) => t.name === "ORLEN S.A.")!;
    expect(orlen.ref).toBe("F-0001");
    expect(orlen.statuses).toEqual(["Brak odpowiedzi", "Udana współpraca", null]);
    expect(orlen.projects.sort()).toEqual(["DA26", "JWK26", "TWE26"]);
    expect(tiles.map((t) => t.name)).not.toContain("Stara Firma");
  });

  it("links the logo through the app proxy only when a logo is set", () => {
    expect(tiles.every((t) => t.logoUrl === null)).toBe(true);
    const withLogo = toTiles({ ...s, companies: [{ ...s.companies[0], logo: "https://x.example/l.png" }] });
    expect(withLogo[0].logoUrl).toMatch(/^\/api\/logo\/F-0001\?v=[a-z0-9]+$/);
  });

  it("never contains sensitive contact data", () => {
    const json = JSON.stringify(tiles);
    expect(json).not.toContain("sponsoring@orlen.example");
    expect(json).not.toContain("+48 111 222 333");
  });
});

describe("filterTiles", () => {
  const tiles = toTiles(s);
  it("matches project acronym, name and industry", () => {
    expect(filterTiles(tiles, "jwk").map((t) => t.name)).toEqual(["ORLEN S.A."]);
    expect(filterTiles(tiles, "bank").map((t) => t.name)).toEqual(["Bank Długi"]);
    expect(filterTiles(tiles, "GASTRO").map((t) => t.name)).toEqual(["Firma Bez ID"]);
  });
  it("returns everything for a blank query", () => {
    expect(filterTiles(tiles, " ")).toHaveLength(tiles.length);
  });
});

import { baseCompanies } from "@/lib/domain/queries";

describe("Baza KZ excludes long-term partners", () => {
  it("baseCompanies leaves out long-term and archived companies", () => {
    expect(baseCompanies(s).map((c) => c.name)).toEqual(["Firma Bez ID", "ORLEN S.A."]);
  });
  it("searchCompanies never returns a long-term partner", () => {
    expect(searchCompanies(s, "bank")).toEqual([]);
  });
});
