"use server";

import { redirect } from "next/navigation";
import { nextId } from "@/lib/domain/ids";
import { columnOf, toRow } from "@/lib/domain/rows";
import { companyByName, companyRef } from "@/lib/domain/queries";
import { appendLog } from "@/lib/log";
import { appendRow, readTab } from "@/lib/sheets/client";
import { getSnapshot, invalidateSnapshot } from "@/lib/sheets/snapshot";
import { validateContact } from "@/lib/validation";
import { editorOrError, stamp, updateById, type FormState } from "@/lib/writes";

export async function saveContact(id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  const guard = await editorOrError();
  if ("error" in guard) return guard.error;
  const { user } = guard;

  const s = await getSnapshot();
  if (id && !s.contacts.some((c) => c.id === id)) return { message: "Tego wpisu nie ma już w bazie. Odśwież stronę." };

  const v = validateContact(fd, s);
  if (!v.ok) return { errors: v.errors };

  if (!id) {
    const sheet = await readTab("kontakty");
    const newId = nextId("K", columnOf("kontakty", sheet, "id")?.cells ?? []);
    await appendRow("kontakty", toRow("kontakty", { ...v.data, id: newId, ...stamp(user) }, sheet[0] ?? []));
    await appendLog(user.email, "zapis_kontaktu", `${newId} (nowy)`);
  } else {
    const ok = await updateById("kontakty", id, { ...v.data, ...stamp(user) });
    if (!ok) return { message: "Nie znaleziono wiersza tego wpisu w arkuszu. Odśwież stronę." };
    await appendLog(user.email, "zapis_kontaktu", id);
  }
  invalidateSnapshot();
  const company = companyByName(s, v.data.company);
  redirect(company ? `/firma/${encodeURIComponent(companyRef(company))}` : "/baza");
}
