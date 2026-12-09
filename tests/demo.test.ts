import { afterEach, describe, expect, it, vi } from "vitest";
import { isDemo } from "@/lib/demo";

afterEach(() => vi.unstubAllEnvs());

describe("isDemo", () => {
  it("is never active in production, even with DEMO_MODE=1", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DEMO_MODE", "1");
    expect(isDemo()).toBe(false);
  });
  it("is active in development only when DEMO_MODE=1", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("DEMO_MODE", "1");
    expect(isDemo()).toBe(true);
    vi.stubEnv("DEMO_MODE", "");
    expect(isDemo()).toBe(false);
  });
});
