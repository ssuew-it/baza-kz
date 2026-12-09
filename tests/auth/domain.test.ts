import { describe, expect, it } from "vitest";
import { getRole, isAllowedEmail, roleAtLeast } from "@/lib/auth/domain";

const D = "samorzad.ue.wroc.pl";

describe("isAllowedEmail", () => {
  it("accepts a verified domain account", () => {
    expect(isAllowedEmail("ania@samorzad.ue.wroc.pl", true, D)).toBe(true);
  });
  it("is case-insensitive", () => {
    expect(isAllowedEmail("ANIA@Samorzad.UE.wroc.pl", true, D)).toBe(true);
  });
  it("rejects other domains", () => {
    expect(isAllowedEmail("ania@gmail.com", true, D)).toBe(false);
  });
  it("rejects look-alike domains", () => {
    expect(isAllowedEmail("ania@samorzad.ue.wroc.pl.evil.com", true, D)).toBe(false);
    expect(isAllowedEmail("ania@evilsamorzad.ue.wroc.pl", true, D)).toBe(false);
  });
  it("rejects unverified or missing emails", () => {
    expect(isAllowedEmail("ania@samorzad.ue.wroc.pl", false, D)).toBe(false);
    expect(isAllowedEmail("ania@samorzad.ue.wroc.pl", undefined, D)).toBe(false);
    expect(isAllowedEmail(null, true, D)).toBe(false);
  });
});

describe("getRole", () => {
  const access = [{ email: "zuza@samorzad.ue.wroc.pl", role: "admin" as const }];
  it("defaults to przegladajacy", () => {
    expect(getRole("x@samorzad.ue.wroc.pl", [])).toBe("przegladajacy");
  });
  it("matches email case-insensitively", () => {
    expect(getRole("Zuza@Samorzad.ue.wroc.pl", access)).toBe("admin");
  });
});

describe("roleAtLeast", () => {
  it("orders roles przegladajacy < edytor < admin", () => {
    expect(roleAtLeast("edytor", "admin")).toBe(false);
    expect(roleAtLeast("admin", "edytor")).toBe(true);
    expect(roleAtLeast("edytor", "edytor")).toBe(true);
    expect(roleAtLeast("przegladajacy", "edytor")).toBe(false);
  });
});
