"use server";

import { randomUUID } from "node:crypto";
import { z } from "zod";
import { roleAtLeast } from "@/lib/auth/domain";
import { currentUser } from "@/lib/auth/session";
import { personKey, personsOf } from "@/lib/domain/persons";
import { companyByRef, contactByRef, contactRef } from "@/lib/domain/queries";
import { appendLog, readLog } from "@/lib/log";
import { REVEAL_ACTION, revealLimit, revealPosition } from "@/lib/reveal";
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
  | { ok: false; error: "limit" | "brak"; limit?: number };

const input = z.union([z.object({ companyRef: z.string().min(1).max(300) }), z.object({ contactRef: z.string().min(1).max(60) })]);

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
    const persons = personsOf(s, company).map((p) => ({ key: personKey(p), email: p.email, phone: p.phone, notes: p.notes }));
    result = { ok: true, email: company.email, phone: company.phone, otherContacts: company.otherContacts, persons, stamp: "" };
  } else {
    const contact = contactByRef(s.contacts, parsed.data.contactRef);
    if (!contact) return { ok: false, error: "brak" };
    objectId = contactRef(contact);
    result = { ok: true, usedContact: contact.usedContact, stamp: "" };
  }

  // Log first, then count up to our own entry: parallel requests cannot all slip under the limit.
  const nonce = randomUUID().slice(0, 8);
  await appendLog(user.email, REVEAL_ACTION, `${objectId} #${nonce}`);
  if (!roleAtLeast(user.role, "edytor")) {
    const limit = revealLimit(s.settings);
    const position = revealPosition(await readLog(), user.email, new Date(), nonce);
    if (position > limit) return { ok: false, error: "limit", limit };
  }
  const when = new Intl.DateTimeFormat("pl-PL", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Warsaw" }).format(new Date());
  return { ...result, stamp: `Odsłonięte przez ${user.name} · ${when}` };
}
