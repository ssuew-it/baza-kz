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
  await appendRow("dziennik", [time.toISOString(), email, action, object]);
}

/**
 * For entries about something already saved: a failed log entry must not look like a failed save,
 * or the user repeats it and creates a duplicate.
 */
export async function logSaved(email: string, action: string, object: string): Promise<void> {
  await appendLog(email, action, object).catch((error) => console.error("[log] entry not written", action, error));
}

/** Fresh (uncached) read. */
export async function readLog(): Promise<LogEntry[]> {
  if (isDemo()) return [...demoLog];
  return parseLog(await readTab("dziennik"));
}
