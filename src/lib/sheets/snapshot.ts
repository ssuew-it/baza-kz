import "server-only";
import { cacheLife, cacheTag, updateTag } from "next/cache";
import { DEMO_SNAPSHOT, isDemo } from "@/lib/demo";
import { batchRead, tabRange } from "./client";
import { parseAccess, parseCompanies, parseContacts, parsePersons, parseProjects, parseSettings } from "./parse";
import type { Snapshot } from "./schema";

export const SHEET_TAG = "sheet";

/**
 * Whole-sheet read, cached ~60 s and tagged so app writes can expire it.
 * Manual edits in the sheet show up after at most about a minute.
 * Note: the snapshot includes sensitive fields — never pass it to client components.
 */
export async function getSnapshot(): Promise<Snapshot> {
  "use cache";
  if (isDemo()) return DEMO_SNAPSHOT;
  cacheTag(SHEET_TAG);
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });

  const [[firmy, projekty, kontakty, dostep, ustawienia], osoby] = await Promise.all([
    batchRead([tabRange("firmy"), tabRange("projekty"), tabRange("kontakty"), tabRange("dostep"), tabRange("ustawienia", "A:B")]),
    // Read apart: a sheet not yet upgraded (no „Osoby” tab) must still load, just without people.
    batchRead([tabRange("osoby")]).then(([rows]) => rows, () => [] as string[][]),
  ]);
  return {
    companies: parseCompanies(firmy),
    persons: parsePersons(osoby),
    projects: parseProjects(projekty),
    contacts: parseContacts(kontakty),
    access: parseAccess(dostep),
    settings: parseSettings(ustawienia),
  };
}

/** Call from server actions after a write: the author sees their change immediately. */
export function invalidateSnapshot(): void {
  updateTag(SHEET_TAG);
}
