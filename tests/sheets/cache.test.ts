import { describe, expect, it } from "vitest";
import { companyHistory } from "@/lib/domain/queries";
import { toTiles } from "@/lib/domain/tiles";
import { pack, unpack } from "@/lib/sheets/pack";
import { fixture } from "../fixtures/snapshot";

describe("pack", () => {
  it("restores the snapshot exactly, Polish letters included", () => {
    expect(unpack(pack(fixture))).toEqual(fixture);
  });
});

describe("a large base", () => {
  const companies = Array.from({ length: 600 }, (_, i) => ({ ...fixture.companies[0], id: `F-${i}`, name: `Firma ${i}`, rowNumber: i + 2 }));
  const contacts = Array.from({ length: 6000 }, (_, i) => ({ ...fixture.contacts[0], id: `K-${i}`, company: `Firma ${i % 600}`, date: `2026-01-${String((i % 28) + 1).padStart(2, "0")}`, rowNumber: i + 2 }));
  const s = { ...fixture, companies, contacts };

  it("builds its tiles without rescanning all contacts for every company", () => {
    const start = performance.now();
    expect(toTiles(s)).toHaveLength(600);
    expect(performance.now() - start).toBeLessThan(500);
  });
  it("keeps the shared index intact when a caller changes the returned list", () => {
    companyHistory(s, companies[0]).length = 0;
    expect(companyHistory(s, companies[0])).toHaveLength(10);
  });
  it("fits the shared cache entry (2 MB) after packing", () => {
    expect(pack(s).length).toBeLessThan(2_000_000);
  });
});
