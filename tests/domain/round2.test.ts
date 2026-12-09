import { describe, expect, it } from "vitest";
import { fixture as s } from "../fixtures/snapshot";
import { doNotCall, projectSummary } from "@/lib/domain/queries";
import { canonicalName, findSimilar, similarity } from "@/lib/domain/similar";
import { toTiles } from "@/lib/domain/tiles";
import type { Contact, Snapshot } from "@/lib/sheets/schema";

const withContacts = (extra: Partial<Contact>[]): Snapshot => ({
  ...s,
  contacts: [...s.contacts, ...extra.map((c, i) => ({ ...s.contacts[0], id: `K-9${i}`, rowNumber: 90 + i, ...c }))],
});

describe("doNotCall", () => {
  it("returns the latest BARDZO-nie contact of the company", () => {
    const snap = withContacts([
      { company: "ORLEN S.A.", project: "TWE26", date: "2026-11-02", status: "BARDZO nie zainteresowany" },
      { company: "ORLEN S.A.", project: "DA26", date: "2026-05-01", status: "BARDZO nie zainteresowany" },
    ]);
    expect(doNotCall(snap, snap.companies[0])?.date).toBe("2026-11-02");
  });
  it("is null when no contact has that status", () => {
    expect(doNotCall(s, s.companies[0])).toBeNull();
  });
  it("marks the tile", () => {
    const snap = withContacts([{ company: "ORLEN S.A.", status: "BARDZO nie zainteresowany" }]);
    expect(toTiles(snap).find((t) => t.name === "ORLEN S.A.")?.doNotCall).toBe(true);
    expect(toTiles(s).find((t) => t.name === "ORLEN S.A.")?.doNotCall).toBe(false);
  });
});

describe("canonicalName", () => {
  it("drops case, Polish diacritics, punctuation and legal forms", () => {
    expect(canonicalName("ORLEN S.A.")).toBe("orlen");
    expect(canonicalName("Żabka Polska sp. z o.o.")).toBe("zabka polska");
    expect(canonicalName("Kancelaria Lex & Partnerzy Sp.k.")).toBe("kancelaria lex partnerzy");
  });
});

describe("similarity / findSimilar", () => {
  it("scores near-identical names high and different names low", () => {
    expect(similarity("orlen", "orlen")).toBe(1);
    expect(similarity("pizzeria neapol", "pizeria neapol")).toBeGreaterThan(0.8);
    expect(similarity("orlen", "bank dlugi")).toBeLessThan(0.3);
  });
  it("finds an existing company despite legal form and a typo", () => {
    expect(findSimilar(s.companies, "Orlen Spółka Akcyjna").map((c) => c.name)).toEqual(["ORLEN S.A."]);
    expect(findSimilar(s.companies, "Firma Bez Id.").map((c) => c.name)).toEqual(["Firma Bez ID"]);
  });
  it("returns nothing for a new name and can exclude the company being edited", () => {
    expect(findSimilar(s.companies, "Kawiarnia Pod Zegarem")).toEqual([]);
    expect(findSimilar(s.companies, "ORLEN S.A.", { excludeName: "ORLEN S.A." })).toEqual([]);
  });
});

describe("projectSummary", () => {
  it("groups companies by their latest status within the project", () => {
    const snap = withContacts([
      { company: "Firma Bez ID", project: "JWK26", date: "2026-03-01", status: "Brak odpowiedzi" },
      { company: "Firma Bez ID", project: "JWK26", date: "2026-03-20", status: "Udana współpraca" },
      { company: "Bank Długi", project: "JWK26", date: "2026-03-02", status: "BARDZO nie zainteresowany" },
    ]);
    const sum = projectSummary(snap, "jwk26")!;
    expect(sum.project.acronym).toBe("JWK26");
    expect(sum.total).toBe(3);
    expect(sum.groups.map((g) => [g.status, g.items.map((i) => i.company.name)])).toEqual([
      ["Udana współpraca", ["Firma Bez ID", "ORLEN S.A."]],
      ["BARDZO nie zainteresowany", ["Bank Długi"]],
    ]);
  });
  it("is null for an unknown project", () => {
    expect(projectSummary(s, "XX99")).toBeNull();
  });
});
