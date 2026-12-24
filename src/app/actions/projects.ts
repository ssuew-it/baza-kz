"use server";

import { revalidatePath } from "next/cache";
import { toRow } from "@/lib/domain/rows";
import { logSaved } from "@/lib/log";
import { appendRow, batchUpdate, readTab } from "@/lib/sheets/client";
import { filterViewRequest } from "@/lib/sheets/setup-requests";
import { getFreshSnapshot, invalidateSnapshot } from "@/lib/sheets/snapshot";
import { validateProject } from "@/lib/validation";
import { editorOrError, updateById, formValues, type FormState } from "@/lib/writes";

export async function createProject(_prev: FormState, fd: FormData): Promise<FormState> {
  const guard = await editorOrError();
  if ("error" in guard) return guard.error;

  const v = validateProject(fd, await getFreshSnapshot());
  if (!v.ok) return { errors: v.errors, values: formValues(fd) };

  const sheet = await readTab("projekty");
  await appendRow("projekty", toRow("projekty", { ...v.data, archived: false }, sheet[0] ?? []));
  try {
    await batchUpdate([filterViewRequest(v.data.acronym)]);
  } catch {
    // Filter view is a convenience for manual work; the project itself is saved.
  }
  invalidateSnapshot();
  await logSaved(guard.user.email, "zapis_projektu", `${v.data.acronym} (nowy)`);
  revalidatePath("/projekty");
  return { message: `Dodano projekt ${v.data.acronym}.` };
}

export async function setProjectArchived(acronym: string, archived: boolean): Promise<FormState> {
  if (typeof acronym !== "string" || typeof archived !== "boolean") return { message: "Nieprawidłowe żądanie." };
  const guard = await editorOrError();
  if ("error" in guard) return guard.error;
  const ok = await updateById("projekty", acronym, { archived });
  if (!ok) return { message: "Nie znaleziono projektu w arkuszu." };
  invalidateSnapshot();
  await logSaved(guard.user.email, "zapis_projektu", `${acronym} (${archived ? "archiwizacja" : "przywrócenie"})`);
  return { message: archived ? `Zarchiwizowano ${acronym}.` : `Przywrócono ${acronym}.` };
}
