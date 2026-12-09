import "server-only";
import { requireRole, type SessionUser } from "@/lib/auth/session";
import { isDemo } from "@/lib/demo";
import { columnLetter, columnOf, findRowById, findRowByName, mergeRow } from "@/lib/domain/rows";
import { readTab, tabRange, updateCells, updateRow } from "@/lib/sheets/client";
import type { TabKey } from "@/lib/sheets/schema";
import type { Errors } from "@/lib/validation";

export type FormState = { errors?: Errors; message?: string } | undefined;

/** Resolves the editor or returns a form error (never throws to the client). */
export async function editorOrError(): Promise<{ user: SessionUser } | { error: FormState }> {
  if (isDemo()) return { error: { message: "Tryb demo — zapis do arkusza jest wyłączony." } };
  try {
    return { user: await requireRole("edytor") };
  } catch {
    return { error: { message: "Nie masz uprawnień do edycji. Poproś admina o rolę edytora." } };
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
  await updateRow(tab, row, mergeRow(tab, sheet[row - 1] ?? [], values, sheet[0] ?? []));
  return true;
}

export async function setColumnValues(tab: TabKey, key: string, rows: number[], value: string): Promise<void> {
  if (rows.length === 0) return;
  const sheet = await readTab(tab);
  const col = columnOf(tab, sheet, key);
  if (!col) return;
  const letter = columnLetter(col.index);
  await updateCells(rows.map((row) => ({ range: tabRange(tab, `${letter}${row}`), value })));
}
