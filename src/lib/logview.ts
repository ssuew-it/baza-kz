import { REVEAL_ACTION, warsawDay } from "@/lib/reveal";
import type { LogEntry } from "@/lib/sheets/schema";

export type LogFilter = { email?: string; action?: string; from?: string; to?: string };

const isDay = (s?: string): s is string => Boolean(s && /^\d{4}-\d{2}-\d{2}$/.test(s));

/** Newest first, filtered on Warsaw calendar days (inclusive), capped at `limit`. */
export function filterLog(log: LogEntry[], f: LogFilter, limit = 500): LogEntry[] {
  const who = f.email?.trim().toLowerCase();
  const from = isDay(f.from) ? f.from : null;
  const to = isDay(f.to) ? f.to : null;
  const out = log.filter((e) => {
    if (who && !e.email.toLowerCase().includes(who)) return false;
    if (f.action && e.action !== f.action) return false;
    const day = warsawDay(e.time);
    if (from && day < from) return false;
    if (to && day > to) return false;
    return true;
  });
  return out.sort((a, b) => b.time.getTime() - a.time.getTime()).slice(0, limit);
}

export function revealsTodayByUser(log: LogEntry[], now: Date): { email: string; count: number }[] {
  const today = warsawDay(now);
  const counts = new Map<string, number>();
  for (const e of log) {
    if (e.action !== REVEAL_ACTION || warsawDay(e.time) !== today) continue;
    const who = e.email.toLowerCase();
    counts.set(who, (counts.get(who) ?? 0) + 1);
  }
  return [...counts].map(([email, count]) => ({ email, count })).sort((a, b) => b.count - a.count || a.email.localeCompare(b.email));
}

export function logActions(log: LogEntry[]): string[] {
  return [...new Set(log.map((e) => e.action))].sort();
}

/** Human-readable log object: drops the reveal nonce, prefixes a known ID with its name. */
export function describeObject(object: string, names: Map<string, string>): string {
  const clean = object.replace(/ #[A-Za-z0-9_-]+$/, "");
  const [head, ...rest] = clean.split(" ");
  const name = names.get(head);
  return name ? [`${name} (${head})`, ...rest].join(" ") : clean;
}

export const ACTION_LABELS: Record<string, string> = {
  odsloniecie_kontaktu: "Odsłonięcie kontaktu",
  zapis_firmy: "Zapis firmy",
  zapis_kontaktu: "Zapis kontaktu",
  zapis_projektu: "Zapis projektu",
  zgloszenie: "Zgłoszenie kontaktu",
  zgloszenie_przyjete: "Przyjęcie zgłoszenia",
  zgloszenie_odrzucone: "Odrzucenie zgłoszenia",
};
