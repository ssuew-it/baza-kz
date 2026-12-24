import "server-only";
import { nextId, normName } from "@/lib/domain/ids";
import { personKey, planPersonWrites, type PersonInput } from "@/lib/domain/persons";
import { cellUpdates, columnOf, toRow } from "@/lib/domain/rows";
import { appendRows, deleteRows, readTab, updateCells } from "@/lib/sheets/client";
import { parsePersons } from "@/lib/sheets/parse";
import type { SessionUser } from "@/lib/auth/session";

/**
 * Makes the company's people in „Osoby” match the form: updates, appends, and deletes
 * those of `shown` (people the form was opened with) that were removed in it.
 * Everything is located from one fresh read; at most one request each for updates, appends and deletions.
 */
export async function savePersons(company: string, submitted: PersonInput[], shown: string[], user: SessionUser): Promise<void> {
  const sheet = await readTab("osoby");
  const header = sheet[0] ?? [];
  const all = parsePersons(sheet);
  const existing = all.filter((p) => normName(p.company) === normName(company)).map((p) => ({ ...p, id: personKey(p) }));
  const plan = planPersonWrites(existing, submitted, shown);
  const stamp = { updatedAt: new Date().toISOString(), updatedBy: user.email };
  const ids = columnOf("osoby", sheet, "id")?.cells ?? [];

  const byKey = new Map(existing.map((p) => [p.id, p]));
  const updates = plan.updates.flatMap(({ id, values }) => {
    const row = byKey.get(id)!.rowNumber;
    const newId = id.startsWith("#") ? nextId("O", ids.concat(all.map((p) => p.id))) : id;
    if (newId !== id) ids.push(newId);
    return cellUpdates("osoby", header, row, { ...values, id: newId, ...stamp });
  });
  await updateCells(updates);

  const rows = plan.appends.map((p) => {
    const id = nextId("O", ids);
    ids.push(id);
    return toRow("osoby", { ...p, id, company, ...stamp }, header);
  });
  await appendRows("osoby", rows);
  await deleteRows("osoby", plan.deletes.map((p) => p.rowNumber));
}
