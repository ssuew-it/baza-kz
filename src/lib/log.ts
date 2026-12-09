import "server-only";
import { isDemo } from "@/lib/demo";
import { parseLog } from "@/lib/reveal";
import { appendRow, readTab } from "@/lib/sheets/client";
import type { LogEntry } from "@/lib/sheets/schema";

const demoLog: LogEntry[] = [];

/** Appends to the protected _Dziennik tab (RAW, so timestamps stay ISO strings). */
export async function appendLog(email: string, action: string, object: string): Promise<void> {
  const time = new Date();
  if (isDemo()) {
    demoLog.push({ time, email, action, object });
    return;
  }
  await appendRow("dziennik", [time.toISOString(), email, action, object], { raw: true });
}

/** Fresh (uncached) read — limits must not be bypassed by a stale cache. */
export async function readLog(): Promise<LogEntry[]> {
  if (isDemo()) return [...demoLog];
  return parseLog(await readTab("dziennik"));
}
