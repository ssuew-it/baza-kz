import "server-only";
import { ForbiddenError, requireRole, type SessionUser } from "@/lib/auth/session";
import { isDemo } from "@/lib/demo";
import { cellUpdates, columnLetter, columnOf, findRowById, findRowByName, renameCascadeRows } from "@/lib/domain/rows";
import { readTab, tabRange, updateCells } from "@/lib/sheets/client";
import type { TabKey } from "@/lib/sheets/schema";
import type { Errors } from "@/lib/validation";

export type FormState = { errors?: Errors; message?: string; values?: Record<string, string> } | undefined;

/** Echo of what the user typed, so a form re-filled after a validation error loses nothing. */
export function formValues(fd: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of fd.entries()) if (typeof v === "string" && !k.startsWith("$")) out[k] = v.slice(0, 5000);
  return out;
}

export const GOOGLE_DOWN = "Arkusz Google chwilowo nie odpowiada. Odczekaj chwilę i spróbuj ponownie.";

/** Resolves the editor or returns a form error (never throws to the client). */
export async function editorOrError(): Promise<{ user: SessionUser } | { error: FormState }> {
  if (isDemo()) return { error: { message: "W trybie demo nic nie zapisuje się w arkuszu." } };
  try {
    return { user: await requireRole("edytor") };
  } catch (error) {
    if (error instanceof ForbiddenError) {
      return { error: { message: "Nie masz uprawnień do edycji. Poproś admina o rolę edytora." } };
    }
    return { error: { message: GOOGLE_DOWN } };
  }
}

export const stamp = (user: SessionUser) => ({ updatedAt: new Date().toISOString(), updatedBy: user.email });

/**
 * Finds the row fresh from the sheet (never from the cached snapshot — rows move when someone sorts by hand)
 * and merges `values` into it. Falls back to the name column for manually added rows without ID.
 */
export async function updateById(
  tab: TabKey,
  id: string,
  values: Record<string, unknown>,
  fallback?: { key: string; value: string },
): Promise<boolean> {
  const sheet = await readTab(tab);
  const idCol = columnOf(tab, sheet, "id") ?? columnOf(tab, sheet, "acronym");
  let row = idCol ? findRowById(idCol.cells, id) : null;
  if (!row && fallback) {
    const col = columnOf(tab, sheet, fallback.key);
    row = col ? findRowByName(col.cells, fallback.value) : null;
  }
  if (!row) return false;
  await updateCells(cellUpdates(tab, sheet[0] ?? [], row, values));
  return true;
}

/** Replaces `oldValue` with `newValue` in one column; rows are located and written from the same read. */
export async function renameInColumn(tab: TabKey, key: string, oldValue: string, newValue: string): Promise<void> {
  const sheet = await readTab(tab);
  const col = columnOf(tab, sheet, key);
  if (!col) return;
  const rows = renameCascadeRows(col.cells, oldValue);
  const letter = columnLetter(col.index);
  await updateCells(rows.map((row) => ({ range: tabRange(tab, `${letter}${row}`), value: newValue })));
}
