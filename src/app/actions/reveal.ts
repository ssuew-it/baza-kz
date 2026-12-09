"use server";

import { z } from "zod";
import { currentUser } from "@/lib/auth/session";
import { companyByRef } from "@/lib/domain/queries";
import { appendLog, readLog } from "@/lib/log";
import { canReveal, countRevealsToday, REVEAL_ACTION, revealLimit } from "@/lib/reveal";
import { getSnapshot } from "@/lib/sheets/snapshot";

export type RevealResult =
  | { ok: true; email?: string; phone?: string; otherContacts?: string; usedContact?: string }
  | { ok: false; error: "limit" | "brak"; limit?: number };

const input = z.union([z.object({ companyRef: z.string().min(1).max(300) }), z.object({ contactId: z.string().min(1).max(40) })]);

/** Returns sensitive contact data for ONE company or contact, after logging the reveal. */
export async function revealContact(raw: unknown): Promise<RevealResult> {
  const user = await currentUser();
  const parsed = input.safeParse(raw);
  if (!user || !parsed.success) return { ok: false, error: "brak" };

  const s = await getSnapshot();
  let objectId: string;
  let result: RevealResult;

  if ("companyRef" in parsed.data) {
    const company = companyByRef(s, parsed.data.companyRef);
    if (!company || company.archived) return { ok: false, error: "brak" };
    objectId = company.id || company.name;
    result = { ok: true, email: company.email, phone: company.phone, otherContacts: company.otherContacts };
  } else {
    const { contactId } = parsed.data;
    const contact = s.contacts.find((c) => c.id === contactId);
    if (!contact) return { ok: false, error: "brak" };
    objectId = contact.id;
    result = { ok: true, usedContact: contact.usedContact };
  }

  const limit = revealLimit(s.settings);
  const used = countRevealsToday(await readLog(), user.email, new Date());
  if (!canReveal({ role: user.role, used, limit })) return { ok: false, error: "limit", limit };

  await appendLog(user.email, REVEAL_ACTION, objectId);
  return result;
}
