import { parseTable } from "@/lib/sheets/parse";
import type { LogEntry } from "@/lib/sheets/schema";

export const REVEAL_ACTION = "odsloniecie_kontaktu";

const dayFormat = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw" });

/** Calendar day (YYYY-MM-DD) in Europe/Warsaw. */
export function warsawDay(d: Date): string {
  return dayFormat.format(d);
}

export function parseLog(values: string[][]): LogEntry[] {
  return parseTable(values, "dziennik")
    .map((r) => ({ time: new Date(r.time), email: r.email, action: r.action, object: r.object }))
    .filter((e) => !Number.isNaN(e.time.getTime()));
}
