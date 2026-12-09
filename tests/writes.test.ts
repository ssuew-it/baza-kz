import { describe, expect, it, vi } from "vitest";

const requireRole = vi.fn();
vi.mock("@/lib/auth/session", () => ({
  requireRole: () => requireRole(),
  ForbiddenError: class ForbiddenError extends Error {},
}));
vi.mock("@/lib/sheets/client", () => ({}));

describe("editorOrError", () => {
  it("explains missing permissions", async () => {
    const { ForbiddenError } = await import("@/lib/auth/session");
    requireRole.mockRejectedValue(new ForbiddenError());
    const { editorOrError } = await import("@/lib/writes");
    const r = await editorOrError();
    expect("error" in r && r.error?.message).toMatch(/uprawnień/);
  });

  it("does not blame permissions for a Google outage", async () => {
    requireRole.mockRejectedValue(Object.assign(new Error("quota"), { status: 429 }));
    const { editorOrError } = await import("@/lib/writes");
    const r = await editorOrError();
    expect("error" in r && r.error?.message).toMatch(/Arkusz Google/);
  });
});
