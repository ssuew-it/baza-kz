import type { Company, Contact, Snapshot, StatusValue } from "@/lib/sheets/schema";
import { fingerprint, normName } from "./ids";
import { firstBy, groupBy, indexed } from "./indexed";

const collator = new Intl.Collator("pl");
const byName = (a: Company, b: Company) => collator.compare(a.name, b.name);

const companiesByName = indexed((rows: readonly Company[]) => firstBy(rows, (c) => normName(c.name)));
const companiesById = indexed((rows: readonly Company[]) => firstBy(rows, (c) => c.id));
const contactsById = indexed((rows: readonly Contact[]) => firstBy(rows, (c) => c.id));
const contactsByProject = indexed((rows: readonly Contact[]) => groupBy(rows, (c) => normName(c.project)));

/** Contacts of each company, newest first, undated last. */
const contactsByCompany = indexed((rows: readonly Contact[]) => {
  const map = groupBy(rows, (c) => normName(c.company));
  for (const list of map.values()) {
    list.sort((a, b) => {
      if (!a.date) return b.date ? 1 : 0;
      if (!b.date) return -1;
      return b.date.localeCompare(a.date);
    });
  }
  return map;
});

export function activeCompanies(s: Snapshot): Company[] {
  return s.companies.filter((c) => !c.archived).sort(byName);
}

/** Baza KZ = companies contacted at projects; long-term partners live in their own section and are not counted here. */
export function baseCompanies(s: Snapshot): Company[] {
  return activeCompanies(s).filter((c) => !c.longTerm);
}

export function longTermCompanies(s: Snapshot): Company[] {
  return activeCompanies(s).filter((c) => c.longTerm);
}

export function companyById(s: Snapshot, id: string): Company | undefined {
  return companiesById(s.companies).get(id);
}

export function companyByName(s: Snapshot, name: string): Company | undefined {
  return companiesByName(s.companies).get(normName(name));
}

/** URL-safe reference: the ID, or `n:<encoded name>` for manually added rows without ID. */
export function companyRef(c: Company): string {
  return c.id || "n:" + encodeURIComponent(c.name);
}

export function companyByRef(s: Snapshot, ref: string): Company | undefined {
  if (!ref.startsWith("n:")) return companyById(s, ref);
  const raw = ref.slice(2);
  let decoded: string | null = null;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    // Already decoded by the router and contains a lone "%".
  }
  return (decoded !== null ? companyByName(s, decoded) : undefined) ?? companyByName(s, raw);
}

export function companyHistory(s: Snapshot, company: Company): Contact[] {
  return [...(contactsByCompany(s.contacts).get(normName(company.name)) ?? [])];
}

export function latestStatuses(s: Snapshot, company: Company, n = 3): (StatusValue | null)[] {
  return companyHistory(s, company)
    .slice(0, n)
    .map((c) => c.status);
}

export function companyProjects(s: Snapshot, company: Company): string[] {
  return [...new Set(companyHistory(s, company).map((c) => c.project).filter(Boolean))];
}

export function searchCompanies(s: Snapshot, q: string): Company[] {
  const query = normName(q);
  const active = baseCompanies(s);
  if (!query) return active;
  return active.filter(
    (c) =>
      normName(c.name).includes(query) ||
      normName(c.industry).includes(query) ||
      companyProjects(s, c).some((p) => normName(p).includes(query)),
  );
}

export type Orphan = { contactId: string; reason: "firma" | "projekt"; value: string };

export function orphans(s: Snapshot): Orphan[] {
  const companies = new Set(s.companies.map((c) => normName(c.name)));
  const projects = new Set(s.projects.map((p) => normName(p.acronym)));
  const result: Orphan[] = [];
  for (const c of s.contacts) {
    if (!companies.has(normName(c.company))) result.push({ contactId: c.id, reason: "firma", value: c.company });
    if (c.project && !projects.has(normName(c.project))) result.push({ contactId: c.id, reason: "projekt", value: c.project });
  }
  return result;
}

/** Stable-ish fingerprint of a contact row's identifying content (for rows added by hand without ID). */
export function contactFingerprint(c: Pick<Contact, "company" | "project" | "date" | "contactedBy">): string {
  return fingerprint([c.company, c.project, c.date, c.contactedBy]);
}

/** URL-safe reference: the ID, or `r<row>-<fingerprint>` for manually added rows without ID. */
export function contactRef(c: Contact): string {
  return c.id || `r${c.rowNumber}-${contactFingerprint(c)}`;
}

export function contactByRef(contacts: Contact[], ref: string): Contact | undefined {
  const m = ref.match(/^r(\d+)-([a-z0-9]+)$/);
  if (!m) return contactsById(contacts).get(ref);
  const [, row, fingerprint] = m;
  const candidates = contacts.filter((c) => !c.id && contactFingerprint(c) === fingerprint);
  return candidates.find((c) => c.rowNumber === Number(row)) ?? candidates[0];
}

export type DuplicateId = { id: string; tab: "Firmy" | "Kontakty"; rows: number[] };

/** IDs shared by several rows — usually a row copy-pasted by hand. Only the first row is reachable in the app. */
export function duplicateIds(s: Snapshot): DuplicateId[] {
  const result: DuplicateId[] = [];
  const scan = (tab: DuplicateId["tab"], rows: { id: string; rowNumber: number }[]) => {
    for (const [id, list] of groupBy(rows, (r) => r.id)) if (list.length > 1) result.push({ id, tab, rows: list.map((r) => r.rowNumber) });
  };
  scan("Firmy", s.companies);
  scan("Kontakty", s.contacts);
  return result;
}

const DO_NOT_CALL: StatusValue = "BARDZO nie zainteresowany";

/** The most recent contact in which the company asked not to be called again, if any. */
export function doNotCall(s: Snapshot, company: Company): Contact | null {
  return companyHistory(s, company).find((c) => c.status === DO_NOT_CALL) ?? null;
}

export const STATUS_ORDER: (StatusValue | null)[] = [
  "Udana współpraca",
  "Zainteresowany – nie na teraz",
  "Brak odpowiedzi",
  "Nie jest zainteresowany",
  "BARDZO nie zainteresowany",
  null,
];

export type ProjectSummary = {
  project: Snapshot["projects"][number];
  total: number;
  groups: { status: StatusValue | null; items: { company: Company; contact: Contact }[] }[];
};

/** Companies contacted for a project, each by its latest contact in that project, grouped by status. */
export function projectSummary(s: Snapshot, acronym: string): ProjectSummary | null {
  const project = s.projects.find((p) => normName(p.acronym) === normName(acronym));
  if (!project) return null;
  const latest = new Map<string, { company: Company; contact: Contact }>();
  for (const contact of contactsByProject(s.contacts).get(normName(project.acronym)) ?? []) {
    const company = companyByName(s, contact.company);
    if (!company || company.archived) continue;
    const key = normName(company.name);
    const prev = latest.get(key);
    if (!prev || (contact.date || "") > (prev.contact.date || "")) latest.set(key, { company, contact });
  }
  const items = [...latest.values()];
  const groups = STATUS_ORDER.map((status) => ({
    status,
    items: items.filter((i) => i.contact.status === status).sort((a, b) => byName(a.company, b.company)),
  })).filter((g) => g.items.length > 0);
  return { project, total: items.length, groups };
}

/** How many companies were contacted for a project. */
export function projectCompanyCount(s: Snapshot, acronym: string): number {
  return new Set((contactsByProject(s.contacts).get(normName(acronym)) ?? []).map((c) => normName(c.company))).size;
}

/** Distinct industries already used, for suggestions in forms. */
export function industriesOf(s: Snapshot): string[] {
  return [...new Set(s.companies.map((c) => c.industry.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pl"));
}
