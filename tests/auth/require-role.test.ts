import { beforeEach, describe, expect, it, vi } from "vitest";
import { fixture } from "../fixtures/snapshot";

const authMock = vi.fn();
vi.mock("@/auth", () => ({ auth: () => authMock() }));
vi.mock("@/lib/sheets/snapshot", () => ({ getSnapshot: async () => fixture, readAccess: async () => fixture.access }));
vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("next/navigation", () => ({ redirect: () => { throw new Error("redirect"); } }));

beforeEach(() => {
  vi.stubEnv("ALLOWED_DOMAIN", "samorzad.ue.wroc.pl");
  for (const k of ["GOOGLE_SHEET_ID", "GOOGLE_SA_EMAIL", "GOOGLE_SA_PRIVATE_KEY", "AUTH_SECRET", "AUTH_GOOGLE_ID", "AUTH_GOOGLE_SECRET", "VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY", "VAPID_SUBJECT"]) {
    vi.stubEnv(k, "x");
  }
});

const asUser = (email: string) => authMock.mockResolvedValue({ user: { email, name: "X" } });

describe("requireRole", () => {
  it("rejects a domain user without an entry in Dostęp", async () => {
    asUser("nobody@samorzad.ue.wroc.pl");
    const { requireRole } = await import("@/lib/auth/session");
    await expect(requireRole("edytor")).rejects.toThrow("Brak uprawnień");
  });
  it("rejects a session from another domain even if listed", async () => {
    asUser("zuza@gmail.com");
    const { requireRole } = await import("@/lib/auth/session");
    await expect(requireRole("edytor")).rejects.toThrow("Brak uprawnień");
  });
  it("accepts the admin listed in Dostęp", async () => {
    asUser("Zuza@samorzad.ue.wroc.pl");
    const { requireRole } = await import("@/lib/auth/session");
    await expect(requireRole("admin")).resolves.toMatchObject({ role: "admin" });
  });
});

describe("blocked accounts", () => {
  it("treats a user with role zablokowany in Dostęp as signed out", async () => {
    fixture.access.push({ email: "byly@samorzad.ue.wroc.pl", role: "zablokowany" });
    asUser("byly@samorzad.ue.wroc.pl");
    const { currentUser } = await import("@/lib/auth/session");
    await expect(currentUser()).resolves.toBeNull();
    fixture.access.pop();
  });
});
