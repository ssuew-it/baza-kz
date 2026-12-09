import { describe, expect, it } from "vitest";
import { fixture as s } from "../fixtures/snapshot";
import { toPublicCompany, toPublicContact } from "@/lib/domain/public";

describe("toPublicCompany", () => {
  it("contains no sensitive contact data", () => {
    const json = JSON.stringify(toPublicCompany(s.companies[0]));
    expect(json).not.toContain("sponsoring@orlen.example");
    expect(json).not.toContain("+48 111 222 333");
    expect(json).not.toContain("jan@orlen.example");
    expect(json).toContain("ORLEN S.A.");
  });
});

describe("toPublicContact", () => {
  it("drops the used contact", () => {
    const json = JSON.stringify(toPublicContact(s.contacts[0]));
    expect(json).not.toContain("sponsoring@orlen.example");
    expect(json).toContain("JWK26");
  });
});
