import "server-only";
import { cacheLife, cacheTag, updateTag } from "next/cache";
import { cache } from "react";
import { DEMO_SNAPSHOT, isDemo } from "@/lib/demo";
import { batchRead, readTab, tabRange } from "./client";
import { pack, unpack } from "./pack";
import { parseAccess, parseCompanies, parseContacts, parsePersons, parseProjects } from "./parse";
import type { AccessEntry, Snapshot } from "./schema";

export const SHEET_TAG = "sheet";

/** A snapshot plus the moment it was read from the sheet. */
type Stored = { readAt: number; snapshot: Snapshot };

/** One request for all tabs: if any of them cannot be read, the whole read fails (never a base with missing people). */
async function readSnapshot(): Promise<Snapshot> {
  const [firmy, projekty, kontakty, dostep, osoby] = await batchRead([
    tabRange("firmy"),
    tabRange("projekty"),
    tabRange("kontakty"),
    tabRange("dostep"),
    tabRange("osoby"),
  ]);
  return {
    companies: parseCompanies(firmy),
    persons: parsePersons(osoby),
    projects: parseProjects(projekty),
    contacts: parseContacts(kontakty),
    access: parseAccess(dostep),
  };
}

/**
 * Shared by all server instances, so most visits never wait for Google. After 60 s the old copy is still
 * served while a new one is read; AutoRefresh then swaps it in on the open page. App writes expire it at once.
 */
async function storedSnapshot(): Promise<string> {
  "use cache: remote";
  cacheTag(SHEET_TAG);
  cacheLife({ stale: 30, revalidate: 60, expire: 60 * 60 * 24 });
  return pack({ readAt: Date.now(), snapshot: await readSnapshot() } satisfies Stored);
}

const stored = cache(async (): Promise<Stored> => unpack<Stored>(await storedSnapshot()));

/**
 * The base for displaying. It may be out of date, so never decide about writes or contact details on it:
 * use getFreshSnapshot / readAccess there. Includes sensitive fields: never pass it to client components.
 */
export async function getSnapshot(): Promise<Snapshot> {
  return isDemo() ? DEMO_SNAPSHOT : (await stored()).snapshot;
}

/** When the displayed snapshot was read and whether a newer one is due; null in demo mode. */
export async function snapshotAge(): Promise<{ readAt: number; stale: boolean } | null> {
  if (isDemo()) return null;
  const { readAt } = await stored();
  return { readAt, stale: Date.now() - readAt > 60_000 };
}

/** Straight from the sheet, for edit forms and saves. */
export async function getFreshSnapshot(): Promise<Snapshot> {
  return isDemo() ? DEMO_SNAPSHOT : readSnapshot();
}

/** Current roles straight from the sheet. */
export async function readAccess(): Promise<AccessEntry[]> {
  return isDemo() ? DEMO_SNAPSHOT.access : parseAccess(await readTab("dostep"));
}

/** Call from server actions after a write: the author sees their change immediately. */
export function invalidateSnapshot(): void {
  updateTag(SHEET_TAG);
}
