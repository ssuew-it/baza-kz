"use server";

import { z } from "zod";
import { currentUserFresh } from "@/lib/auth/session";
import { personKey, personsOf } from "@/lib/domain/persons";
import { companyByRef, contactByRef, contactRef } from "@/lib/domain/queries";
import { appendLog } from "@/lib/log";
import { REVEAL_ACTION } from "@/lib/reveal";
import { getSnapshot } from "@/lib/sheets/snapshot";

export type RevealResult =
  | {
      ok: true;
      email?: string;
      phone?: string;
      otherContacts?: string;
      usedContact?: string;
      /** Contact details of the company's people, keyed like PublicPerson.id. */
      persons?: { key: string; email: string; phone: string; notes: string }[];
      stamp: string;
    }
  | { ok: false };

const input = z.union([z.object({ companyRef: z.string().min(1).max(300) }), z.object({ contactRef: z.string().min(1).max(60) })]);

/** Returns sensitive contact data for ONE company or contact, after logging the reveal. */
export async function revealContact(raw: unknown): Promise<RevealResult> {
  const user = await currentUserFresh();
  const parsed = input.safeParse(raw);
  if (!user || !parsed.success) return { ok: false };

  const s = await getSnapshot();
  let objectId: string;
  let result: RevealResult;

  if ("companyRef" in parsed.data) {
    const company = companyByRef(s, parsed.data.companyRef);
    if (!company || company.archived) return { ok: false };
    objectId = company.id || company.name;
    const persons = personsOf(s, company).map((p) => ({ key: personKey(p), email: p.email, phone: p.phone, notes: p.notes }));
    result = { ok: true, email: company.email, phone: company.phone, otherContacts: company.otherContacts, persons, stamp: "" };
  } else {
    const contact = contactByRef(s.contacts, parsed.data.contactRef);
    if (!contact) return { ok: false };
    objectId = contactRef(contact);
    result = { ok: true, usedContact: contact.usedContact, stamp: "" };
  }

  // Logged first: contact details never leave the server without an entry.
  await appendLog(user.email, REVEAL_ACTION, objectId);
  const when = new Intl.DateTimeFormat("pl-PL", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Warsaw" }).format(new Date());
  return { ...result, stamp: `Odsłonięte przez ${user.name} · ${when}` };
}
