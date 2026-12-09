import { roleAtLeast } from "@/lib/auth/domain";
import { parseTable } from "@/lib/sheets/parse";
import type { LogEntry, Role } from "@/lib/sheets/schema";

export const REVEAL_ACTION = "odsloniecie_kontaktu";
export const DEFAULT_REVEAL_LIMIT = 20;

const dayFormat = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw" });

/** Calendar day (YYYY-MM-DD) in Europe/Warsaw. */
export function warsawDay(d: Date): string {
  return dayFormat.format(d);
}

export function countRevealsToday(log: LogEntry[], email: string, now: Date): number {
  const who = email.toLowerCase();
  const today = warsawDay(now);
  return log.filter(
    (e) => e.action === REVEAL_ACTION && e.email.toLowerCase() === who && warsawDay(e.time) === today,
  ).length;
}

export function canReveal({ role, used, limit }: { role: Role; used: number; limit: number }): boolean {
  return roleAtLeast(role, "edytor") || used < limit;
}

export function revealLimit(settings: Record<string, string>): number {
  const n = Number.parseInt(settings.limit_odsloniec ?? "", 10);
  return Number.isFinite(n) && n >= 0 ? n : DEFAULT_REVEAL_LIMIT;
}

export function parseLog(values: string[][]): LogEntry[] {
  return parseTable(values, "dziennik")
    .map((r) => ({ time: new Date(r.time), email: r.email, action: r.action, object: r.object }))
    .filter((e) => !Number.isNaN(e.time.getTime()));
}

/**
 * 1-based position of this request's log entry (tagged ` #<nonce>`) among the user's reveals today,
 * in sheet order. Used after appending, so parallel requests each get a distinct position and only the
 * first `limit` of them pass. Missing entry → Infinity (fail closed).
 */
export function revealPosition(log: LogEntry[], email: string, now: Date, nonce: string): number {
  const who = email.toLowerCase();
  const today = warsawDay(now);
  let count = 0;
  for (const e of log) {
    if (e.action !== REVEAL_ACTION || e.email.toLowerCase() !== who || warsawDay(e.time) !== today) continue;
    count++;
    if (e.object.endsWith(` #${nonce}`)) return count;
  }
  return Number.POSITIVE_INFINITY;
}
