import { describe, expect, it, vi } from "vitest";
import { withRetry } from "@/lib/retry";

const err = (status: number) => Object.assign(new Error(`HTTP ${status}`), { status });

describe("withRetry", () => {
  it("retries rate-limit and server errors, then succeeds", async () => {
    const sleep = vi.fn(async () => {});
    let calls = 0;
    const result = await withRetry(async () => {
      calls++;
      if (calls < 3) throw err(calls === 1 ? 429 : 503);
      return "ok";
    }, { sleep });
    expect(result).toBe("ok");
    expect(calls).toBe(3);
    expect(sleep).toHaveBeenCalledTimes(2);
  });

  it("does not retry client errors such as 403", async () => {
    let calls = 0;
    await expect(withRetry(async () => { calls++; throw err(403); }, { sleep: async () => {} })).rejects.toThrow("HTTP 403");
    expect(calls).toBe(1);
  });

  it("gives up after the last attempt", async () => {
    let calls = 0;
    await expect(withRetry(async () => { calls++; throw err(429); }, { sleep: async () => {}, attempts: 3 })).rejects.toThrow("HTTP 429");
    expect(calls).toBe(3);
  });

  it("reads the status from googleapis error shapes", async () => {
    let calls = 0;
    const gaxios = () => Object.assign(new Error("quota"), { response: { status: 429 } });
    await expect(withRetry(async () => { calls++; throw gaxios(); }, { sleep: async () => {}, attempts: 2 })).rejects.toThrow("quota");
    expect(calls).toBe(2);
  });
});

describe("withRetry for non-idempotent calls", () => {
  it("retries only the statuses listed in retryOn", async () => {
    let calls = 0;
    await expect(withRetry(async () => { calls++; throw err(503); }, { sleep: async () => {}, retryOn: [429] })).rejects.toThrow("HTTP 503");
    expect(calls).toBe(1);
  });
});
