import type { Person, Snapshot } from "@/lib/sheets/schema";
import { fingerprint, normName } from "./ids";
import { groupBy, indexed } from "./indexed";

export type PersonInput = { id: string; name: string; role: string; email: string; phone: string; notes: string };
export type PublicPerson = { id: string; name: string; role: string; hasContact: boolean };

/** Key for a person row: its ID, or `#<row>-<hash of name>` for rows typed by hand without an ID (rows can move). */
export const personKey = (p: { id: string; rowNumber: number; name: string }) => p.id || `#${p.rowNumber}-${fingerprint([p.name])}`;

const FIELDS = ["name", "role", "email", "phone", "notes"] as const;

const personsByCompany = indexed((rows: readonly Person[]) => groupBy(rows, (p) => normName(p.company)));

export function personsOf(s: Pick<Snapshot, "persons">, company: { name: string }): Person[] {
  return [...(personsByCompany(s.persons).get(normName(company.name)) ?? [])].sort((a, b) => a.rowNumber - b.rowNumber);
}

/** Allowlist: only name and role reach the browser without a logged reveal. */
export function toPublicPerson(p: Person): PublicPerson {
  return { id: personKey(p), name: p.name, role: p.role, hasContact: Boolean(p.email || p.phone || p.notes) };
}

/**
 * Diff between the company's people in the sheet and what the form submitted. `shown` lists the people the
 * form was opened with: only they can be deleted, so someone added in the meantime is never lost.
 */
export function planPersonWrites(existing: Person[], submitted: PersonInput[], shown: string[]) {
  const byId = new Map(existing.filter((p) => p.id).map((p) => [p.id, p]));
  const kept = new Set<string>();
  const updates: { id: string; values: Omit<PersonInput, "id"> }[] = [];
  const appends: PersonInput[] = [];
  for (const input of submitted) {
    const current = input.id ? byId.get(input.id) : undefined;
    if (!current) {
      appends.push(input);
      continue;
    }
    kept.add(current.id);
    const { id, ...values } = input;
    if (FIELDS.some((f) => current[f] !== values[f])) updates.push({ id, values });
  }
  const deletes = existing.filter((p) => p.id && shown.includes(p.id) && !kept.has(p.id));
  return { updates, appends, deletes };
}

const EMAIL = /[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+/;
const PHONE = /(?:\+\d{2}\s?)?\d{3}[\s-]?\d{3}[\s-]?\d{3}/;

/** Pulls an email and a phone number out of a free-text "how to reach them" field. */
export function splitContact(text: string): { email: string; phone: string; rest: string } {
  const email = EMAIL.exec(text)?.[0] ?? "";
  const phone = PHONE.exec(text)?.[0] ?? "";
  let rest = text;
  for (const part of [email, phone]) if (part) rest = rest.replace(part, "");
  rest = rest.replace(/\b(tel\.?|telefon|mail|e-mail)\b:?/gi, "").replace(/^[\s,;.:-]+|[\s,;.:-]+$/g, "").replace(/\s{2,}/g, " ");
  return { email, phone, rest };
}
