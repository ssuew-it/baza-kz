"use server";

import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth/session";
import { isDemo } from "@/lib/demo";
import { appendLog } from "@/lib/log";
import { appendProposal, readProposals, setProposalStatus } from "@/lib/proposals";
import { notify } from "@/lib/push/send";
import { getSnapshot } from "@/lib/sheets/snapshot";
import { validateProposal } from "@/lib/validation";
import { editorOrError, formValues, GOOGLE_DOWN, type FormState } from "@/lib/writes";

/** Any signed-in member can propose a company; editors decide what enters the base. */
export async function submitProposal(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) return { message: "Zaloguj się ponownie." };
  if (isDemo()) return { message: "W trybie demo nic nie zapisuje się w arkuszu.", values: formValues(fd) };
  const v = validateProposal(fd);
  if (!v.ok) return { errors: v.errors, values: formValues(fd) };

  let id: string;
  try {
    id = await appendProposal(v.data, user.email);
  } catch {
    return { message: GOOGLE_DOWN, values: formValues(fd) };
  }
  await appendLog(user.email, "zgloszenie", `${id} ${v.data.company}`).catch(() => undefined);

  const editors = new Set((await getSnapshot()).access.filter((a) => a.role === "edytor" || a.role === "admin").map((a) => a.email));
  await notify("nowe_zgloszenie", { title: "Nowe zgłoszenie w Bazie KZ", body: v.data.company, url: "/zgloszenia" }, { excludeEmail: user.email, onlyEmails: editors });
  redirect("/zgloszenia/nowe?wyslano=1");
}

export async function rejectProposal(id: string, _prev: FormState, fd: FormData): Promise<FormState> {
  if (typeof id !== "string") return { message: "Nieprawidłowe żądanie." };
  const guard = await editorOrError();
  if ("error" in guard) return guard.error;
  const reason = String(fd.get("reason") ?? "").trim().slice(0, 300);
  if (!reason) return { errors: { reason: "Napisz krótko dlaczego. Zgłaszający zobaczy ten powód." } };

  const proposal = (await readProposals()).find((p) => p.id === id);
  if (!proposal || proposal.status !== "nowe") return { message: "To zgłoszenie zostało już rozpatrzone. Odśwież stronę." };
  if (!(await setProposalStatus(id, "odrzucone", guard.user.email, reason))) return { message: "Nie znaleziono zgłoszenia w arkuszu." };
  await appendLog(guard.user.email, "zgloszenie_odrzucone", `${id} ${proposal.company}`).catch(() => undefined);
  redirect("/zgloszenia");
}
