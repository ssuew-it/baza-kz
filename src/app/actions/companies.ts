"use server";

import { redirect } from "next/navigation";
import { nextId } from "@/lib/domain/ids";
import { columnOf, renameCascadeRows, toRow } from "@/lib/domain/rows";
import { companyByRef, companyRef } from "@/lib/domain/queries";
import { appendLog } from "@/lib/log";
import { afterCompanyCreated } from "@/lib/push/hooks";
import { appendRow, readTab } from "@/lib/sheets/client";
import { getSnapshot, invalidateSnapshot } from "@/lib/sheets/snapshot";
import { validateCompany } from "@/lib/validation";
import { editorOrError, setColumnValues, stamp, updateById, type FormState } from "@/lib/writes";

export async function saveCompany(ref: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  const guard = await editorOrError();
  if ("error" in guard) return guard.error;
  const { user } = guard;

  const s = await getSnapshot();
  const existing = ref ? companyByRef(s, ref) : undefined;
  if (ref && !existing) return { message: "Tej firmy nie ma już w bazie. Odśwież stronę." };

  const v = validateCompany(fd, s, { currentName: existing?.name });
  if (!v.ok) return { errors: v.errors };

  let id: string;
  if (!existing) {
    const sheet = await readTab("firmy");
    id = nextId("F", columnOf("firmy", sheet, "id")?.cells ?? []);
    await appendRow("firmy", toRow("firmy", { ...v.data, id, archived: false, ...stamp(user) }, sheet[0] ?? []));
    await appendLog(user.email, "zapis_firmy", `${id} (nowa)`);
    invalidateSnapshot();
    await afterCompanyCreated({ ...v.data, id }, user.email);
  } else {
    id = existing.id || nextId("F", s.companies.map((c) => c.id));
    const found = await updateById("firmy", existing.id, { ...v.data, id, ...stamp(user) }, { key: "name", value: existing.name });
    if (!found) return { message: "Nie znaleziono wiersza tej firmy w arkuszu. Odśwież stronę i spróbuj ponownie." };
    if (v.data.name !== existing.name) {
      const contacts = await readTab("kontakty");
      const rows = renameCascadeRows(columnOf("kontakty", contacts, "company")?.cells ?? [], existing.name);
      await setColumnValues("kontakty", "company", rows, v.data.name);
    }
    await appendLog(user.email, "zapis_firmy", id);
    invalidateSnapshot();
  }
  redirect(`/firma/${encodeURIComponent(id)}`);
}

export async function setCompanyArchived(ref: string, archived: boolean): Promise<FormState> {
  const guard = await editorOrError();
  if ("error" in guard) return guard.error;
  const s = await getSnapshot();
  const company = companyByRef(s, ref);
  if (!company) return { message: "Tej firmy nie ma już w bazie." };
  const ok = await updateById("firmy", company.id, { archived, ...stamp(guard.user) }, { key: "name", value: company.name });
  if (!ok) return { message: "Nie znaleziono wiersza tej firmy w arkuszu." };
  await appendLog(guard.user.email, "zapis_firmy", `${company.id || company.name} (${archived ? "archiwizacja" : "przywrócenie"})`);
  invalidateSnapshot();
  redirect(archived ? "/baza" : `/firma/${encodeURIComponent(companyRef(company))}`);
}
