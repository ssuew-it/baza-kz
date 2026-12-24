"use server";

import { redirect } from "next/navigation";
import { nextId } from "@/lib/domain/ids";
import { columnOf, toRow } from "@/lib/domain/rows";
import { companyByRef, companyRef } from "@/lib/domain/queries";
import { logSaved } from "@/lib/log";
import { setProposalStatus } from "@/lib/proposals";
import { afterCompanyCreated } from "@/lib/push/hooks";
import { appendRow, readTab } from "@/lib/sheets/client";
import { getFreshSnapshot, invalidateSnapshot } from "@/lib/sheets/snapshot";
import { savePersons } from "@/lib/persons";
import { validateCompany, validatePersons } from "@/lib/validation";
import { editorOrError, renameInColumn, stamp, updateById, formValues, type FormState } from "@/lib/writes";

export async function saveCompany(ref: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  if (ref !== null && typeof ref !== "string") return { message: "Nieprawidłowe żądanie." };
  const guard = await editorOrError();
  if ("error" in guard) return guard.error;
  const { user } = guard;

  const s = await getFreshSnapshot();
  const existing = ref ? companyByRef(s, ref) : undefined;
  if (ref && !existing) return { message: "Tej firmy nie ma już w bazie. Odśwież stronę." };

  const v = validateCompany(fd, s, { currentName: existing?.name });
  const people = validatePersons(fd);
  const shown = fd.getAll("person.shown").map(String);
  if (!v.ok || !people.ok) {
    // Repeated person fields do not fit the flat values map; they travel as JSON for the re-render.
    const persons = ["id", "name", "role", "email", "phone", "notes"].map((k) => fd.getAll(`person.${k}`).map(String));
    const rows = persons[1].map((_, i) => Object.fromEntries(["id", "name", "role", "email", "phone", "notes"].map((k, j) => [k, persons[j][i] ?? ""])));
    return {
      errors: { ...(v.ok ? {} : v.errors), ...(people.ok ? {} : people.errors) },
      values: { ...formValues(fd), persons: JSON.stringify(rows) },
    };
  }

  let id: string;
  if (!existing) {
    const sheet = await readTab("firmy");
    id = nextId("F", columnOf("firmy", sheet, "id")?.cells ?? []);
    await appendRow("firmy", toRow("firmy", { ...v.data, id, archived: false, ...stamp(user) }, sheet[0] ?? []));
    // Invalidate first: a retry after a later failure must see the new row (no duplicate company).
    invalidateSnapshot();
    await logSaved(user.email, "zapis_firmy", `${id} (nowa)`);
    const personsSaved = await savePersons(v.data.name, people.data, [], user).then(() => true, () => false);
    await afterCompanyCreated({ ...v.data, id }, user.email);
    const proposalId = String(fd.get("proposalId") ?? "");
    if (/^Z-\d+$/.test(proposalId)) {
      await setProposalStatus(proposalId, "przyjęte", user.email, `dodana jako ${id}`)
        .then(() => logSaved(user.email, "zgloszenie_przyjete", `${proposalId} → ${id}`))
        .catch(() => undefined);
    }
    if (!personsSaved) return { message: "Firma jest już w bazie, ale nie udało się zapisać osób kontaktowych. Otwórz jej kartę i dopisz je w edycji.", values: formValues(fd) };
  } else {
    id = existing.id || nextId("F", s.companies.map((c) => c.id));
    const found = await updateById("firmy", existing.id, { ...v.data, id, ...stamp(user) }, { key: "name", value: existing.name });
    if (!found) return { message: "Nie znaleziono wiersza tej firmy w arkuszu. Odśwież stronę i spróbuj ponownie." };
    if (v.data.name !== existing.name) {
      await renameInColumn("kontakty", "company", existing.name, v.data.name);
      await renameInColumn("osoby", "company", existing.name, v.data.name);
    }
    await savePersons(v.data.name, people.data, shown, user);
    invalidateSnapshot();
    await logSaved(user.email, "zapis_firmy", id);
  }
  redirect(`/firma/${encodeURIComponent(id)}`);
}

export async function setCompanyArchived(ref: string, archived: boolean, _prev?: FormState): Promise<FormState> {
  if (typeof ref !== "string" || typeof archived !== "boolean") return { message: "Nieprawidłowe żądanie." };
  const guard = await editorOrError();
  if ("error" in guard) return guard.error;
  const s = await getFreshSnapshot();
  const company = companyByRef(s, ref);
  if (!company) return { message: "Tej firmy nie ma już w bazie." };
  const ok = await updateById("firmy", company.id, { archived, ...stamp(guard.user) }, { key: "name", value: company.name });
  if (!ok) return { message: "Nie znaleziono wiersza tej firmy w arkuszu." };
  invalidateSnapshot();
  await logSaved(guard.user.email, "zapis_firmy", `${company.id || company.name} (${archived ? "archiwizacja" : "przywrócenie"})`);
  redirect(archived ? "/baza" : `/firma/${encodeURIComponent(companyRef(company))}`);
}
