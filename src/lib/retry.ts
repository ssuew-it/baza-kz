const RETRYABLE = new Set([429, 500, 502, 503, 504]);

function statusOf(error: unknown): number | undefined {
  const e = error as { status?: number; code?: number; response?: { status?: number } };
  return e?.response?.status ?? e?.status ?? (typeof e?.code === "number" ? e.code : undefined);
}

/**
 * Retries Google API calls on rate limits and transient server errors, with exponential backoff.
 * Non-idempotent calls (append, structural batchUpdate) pass `retryOn: [429]`: a 5xx may have been applied.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  opts: { attempts?: number; baseMs?: number; sleep?: (ms: number) => Promise<void>; retryOn?: number[] } = {},
): Promise<T> {
  const attempts = opts.attempts ?? 4;
  const baseMs = opts.baseMs ?? 400;
  const retryable = opts.retryOn ? new Set(opts.retryOn) : RETRYABLE;
  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (error) {
      const status = statusOf(error);
      if (attempt >= attempts || status === undefined || !retryable.has(status)) throw error;
      await sleep(baseMs * 2 ** (attempt - 1) + Math.random() * 100);
    }
  }
}
