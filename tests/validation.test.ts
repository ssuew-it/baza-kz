import { describe, expect, it } from "vitest";
import { fixture as s } from "./fixtures/snapshot";
import { validateCompany, validateContact, validateProject } from "@/lib/validation";

const form = (data: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(data)) fd.set(k, v);
  return fd;
};

describe("validateProject", () => {
  it("requires an uppercase acronym with a 2-digit year", () => {
    expect(validateProject(form({ acronym: "jwk26" }), s).ok).toBe(false);
    expect(validateProject(form({ acronym: "ME27" }), s).ok).toBe(true);
  });
  it("rejects a duplicate acronym", () => {
    const r = validateProject(form({ acronym: "JWK26" }), s);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.acronym).toMatch(/istnieje/);
  });
});

describe("validateCompany", () => {
  it("requires a name", () => {
    const r = validateCompany(form({ name: "  " }), s);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.name).toBeDefined();
  });
  it("rejects a name that already exists (normalized)", () => {
    expect(validateCompany(form({ name: " orlen  s.a." }), s).ok).toBe(false);
  });
  it("allows keeping its own name when editing", () => {
    expect(validateCompany(form({ name: "ORLEN S.A." }), s, { currentName: "ORLEN S.A." }).ok).toBe(true);
  });
  it("requires http(s) links", () => {
    expect(validateCompany(form({ name: "Nowa", website: "javascript:alert(1)" }), s).ok).toBe(false);
    expect(validateCompany(form({ name: "Nowa", website: "https://nowa.pl" }), s).ok).toBe(true);
  });
  it("parses checkbox and learners", () => {
    const r = validateCompany(form({ name: "Nowa", longTerm: "on", learners: "Ania, Jan ," }), s);
    expect(r.ok && r.data.longTerm).toBe(true);
    expect(r.ok && r.data.learners).toEqual(["Ania", "Jan"]);
  });
});

describe("validateContact", () => {
  const base = { company: "ORLEN S.A.", project: "JWK26", status: "Brak odpowiedzi" };
  it("accepts a valid contact", () => {
    expect(validateContact(form(base), s).ok).toBe(true);
  });
  it("rejects an unknown status", () => {
    expect(validateContact(form({ ...base, status: "Może kiedyś" }), s).ok).toBe(false);
  });
  it("rejects a company that does not exist", () => {
    expect(validateContact(form({ ...base, company: "Krzak sp. z o.o." }), s).ok).toBe(false);
  });
  it("rejects an unknown project", () => {
    expect(validateContact(form({ ...base, project: "XX99" }), s).ok).toBe(false);
  });
  it("rejects a malformed date but accepts an empty one", () => {
    expect(validateContact(form({ ...base, date: "5 marca" }), s).ok).toBe(false);
    expect(validateContact(form({ ...base, date: "" }), s).ok).toBe(true);
  });
  it("rejects an unknown cooperation type", () => {
    expect(validateContact(form({ ...base, cooperationType: "kredyt" }), s).ok).toBe(false);
  });
});

describe("validateCompany — similar names", () => {
  it("blocks a probable duplicate unless confirmed as distinct", () => {
    const r = validateCompany(form({ name: "Orlen Spółka Akcyjna" }), s);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.name).toMatch(/ORLEN S\.A\./);
    expect(validateCompany(form({ name: "Orlen Spółka Akcyjna", confirmDistinct: "on" }), s).ok).toBe(true);
  });
  it("does not flag the company's own name when editing", () => {
    expect(validateCompany(form({ name: "Orlen SA" }), s, { currentName: "ORLEN S.A." }).ok).toBe(true);
  });
});
