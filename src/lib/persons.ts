import "server-only";
import { nextId, normName } from "@/lib/domain/ids";
import { personKey, planPersonWrites, type PersonInput } from "@/lib/domain/persons";
import { cellUpdates, columnOf, toRow } from "@/lib/domain/rows";
import { appendRow, batchUpdate, readTab, sheetIdOf, updateCells } from "@/lib/sheets/client";
import { parsePersons } from "@/lib/sheets/parse";
import type { SessionUser } from "@/lib/auth/session";


/**
 * Makes the company's people in „Osoby” match the form: updates, appends, deletes.
 * Everything is located from one fresh read; deletions go bottom-up so row numbers stay valid.
 */
export async function savePersons(company: string, submitted: PersonInput[], user: SessionUser): Promise<void> {
  const sheet = await readTab("osoby");
  const header = sheet[0] ?? [];
  const all = parsePersons(sheet);
  const existing = all.filter((p) => normName(p.company) === normName(company)).map((p) => ({ ...p, id: personKey(p) }));
  const plan = planPersonWrites(existing, submitted);
  const stamp = { updatedAt: new Date().toISOString(), updatedBy: user.email };
  const ids = columnOf("osoby", sheet, "id")?.cells ?? [];

  const updates = plan.updates.flatMap(({ id, values }) => {
    const row = existing.find((p) => p.id === id)!.rowNumber;
    const newId = id.startsWith("#") ? nextId("O", ids.concat(all.map((p) => p.id))) : id;
    if (newId !== id) ids.push(newId);
    return cellUpdates("osoby", header, row, { ...values, id: newId, ...stamp });
  });
  await updateCells(updates);

  for (const p of plan.appends) {
    const id = nextId("O", ids);
    ids.push(id);
    await appendRow("osoby", toRow("osoby", { ...p, id, company, ...stamp }, header));
  }

  if (plan.deletes.length) {
    const sheetId = await sheetIdOf("osoby");
    const rows = plan.deletes.map((p) => p.rowNumber).sort((a, b) => b - a);
    await batchUpdate(rows.map((r) => ({ deleteDimension: { range: { sheetId, dimension: "ROWS", startIndex: r - 1, endIndex: r } } })));
  }
}
