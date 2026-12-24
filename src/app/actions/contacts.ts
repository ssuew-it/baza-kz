"use server";

import { redirect } from "next/navigation";
import { nextId } from "@/lib/domain/ids";
import { cellUpdates, columnOf, toRow } from "@/lib/domain/rows";
import { companyByName, companyRef, contactByRef } from "@/lib/domain/queries";
import { logSaved } from "@/lib/log";
import { appendRow, readTab, updateCells } from "@/lib/sheets/client";
import { parseContacts } from "@/lib/sheets/parse";
import { getFreshSnapshot, invalidateSnapshot } from "@/lib/sheets/snapshot";
import { GENERAL_PROJECT } from "@/lib/sheets/schema";
import { validateContact } from "@/lib/validation";
import { editorOrError, stamp, formValues, type FormState } from "@/lib/writes";

export async function saveContact(ref: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  if (ref !== null && typeof ref !== "string") return { message: "Nieprawidłowe żądanie." };
  const guard = await editorOrError();
  if ("error" in guard) return guard.error;
  const { user } = guard;

  const s = await getFreshSnapshot();
  if (ref !== null && (typeof ref !== "string" || !contactByRef(s.contacts, ref))) {
    return { message: "Tego wpisu nie ma już w bazie. Odśwież stronę." };
  }

  const v = validateContact(fd, s);
  if (!v.ok) return { errors: v.errors, values: formValues(fd) };

  // „Samorząd” must exist in Projekty, or the sheet's own dropdown check flags the row.
  if (v.data.project === GENERAL_PROJECT.acronym && !s.projects.some((p) => p.acronym === GENERAL_PROJECT.acronym)) {
    const projekty = await readTab("projekty");
    if (!columnOf("projekty", projekty, "acronym")?.cells.includes(GENERAL_PROJECT.acronym)) {
      await appendRow("projekty", toRow("projekty", { acronym: GENERAL_PROJECT.acronym, fullName: GENERAL_PROJECT.fullName, archived: false }, projekty[0] ?? []));
    }
  }

  if (ref === null) {
    const sheet = await readTab("kontakty");
    const newId = nextId("K", columnOf("kontakty", sheet, "id")?.cells ?? []);
    await appendRow("kontakty", toRow("kontakty", { ...v.data, id: newId, ...stamp(user) }, sheet[0] ?? []));
    invalidateSnapshot();
    await logSaved(user.email, "zapis_kontaktu", `${newId} (nowy)`);
  } else {
    // Locate the row fresh (rows move when sorted by hand); ID-less manual rows get an ID now.
    const sheet = await readTab("kontakty");
    const row = contactByRef(parseContacts(sheet), ref);
    if (!row) return { message: "Nie znaleziono wiersza tego wpisu w arkuszu. Odśwież stronę." };
    const id = row.id || nextId("K", columnOf("kontakty", sheet, "id")?.cells ?? []);
    await updateCells(cellUpdates("kontakty", sheet[0] ?? [], row.rowNumber, { ...v.data, id, ...stamp(user) }));
    invalidateSnapshot();
    await logSaved(user.email, "zapis_kontaktu", id);
  }
  const company = companyByName(s, v.data.company);
  redirect(company ? `/firma/${encodeURIComponent(companyRef(company))}` : "/baza");
}
