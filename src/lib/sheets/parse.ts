import {
  HEADERS,
  PROPOSAL_STATUSES,
  ROLES,
  STATUSES,
  type AccessEntry,
  type Company,
  type Contact,
  type Person,
  type Project,
  type Proposal,
  type ProposalStatus,
  type StatusValue,
  type TabKey,
} from "./schema";

export type RawRow = Record<string, string> & { __row: string };

/** Maps sheet rows to objects keyed by schema keys, using the header row (any column order). */
export function parseTable(values: string[][], tab: TabKey): RawRow[] {
  if (values.length === 0) return [];
  const [headerRow, ...dataRows] = values;
  const byHeader = new Map<string, string>(HEADERS[tab].map((c) => [c.header, c.key]));
  const keys = headerRow.map((h) => byHeader.get(String(h ?? "").trim()));

  const rows: RawRow[] = [];
  dataRows.forEach((cells, index) => {
    const trimmed = cells.map((cell) => String(cell ?? "").trim());
    if (trimmed.every((cell) => cell === "")) return;
    const row = { __row: String(index + 2) } as RawRow;
    for (const column of HEADERS[tab]) row[column.key] = "";
    keys.forEach((key, i) => {
      if (key) row[key] = trimmed[i] ?? "";
    });
    rows.push(row);
  });
  return rows;
}

const normStatus = (s: string) =>
  s
    .toLowerCase()
    .replace(/\s*[-—‒−–]\s*/g, " – ")
    .replace(/\s+/g, " ")
    .trim();

const STATUS_LOOKUP = new Map<string, StatusValue>(STATUSES.map((s) => [normStatus(s.value), s.value]));

export function parseStatus(raw: string): StatusValue | null {
  return STATUS_LOOKUP.get(normStatus(raw)) ?? null;
}

export function parseBool(raw: string): boolean {
  return ["true", "prawda", "tak", "x", "1"].includes(raw.trim().toLowerCase());
}

export function normalizeDate(raw: string): string {
  const s = raw.trim();
  const match = s.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/);
  if (!match) return s;
  const [, d, m, y] = match;
  return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
}

const splitList = (raw: string) =>
  raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

export function parseCompanies(values: string[][]): Company[] {
  return parseTable(values, "firmy")
    .filter((r) => r.name !== "")
    .map((r) => ({
      rowNumber: Number(r.__row),
      id: r.id,
      name: r.name,
      industry: r.industry,
      logo: r.logo,
      website: r.website,
      email: r.email,
      phone: r.phone,
      otherContacts: r.otherContacts,
      mediapack: r.mediapack,
      longTerm: parseBool(r.longTerm),
      caretaker: r.caretaker,
      learners: splitList(r.learners),
      brandGuidelines: r.brandGuidelines,
      notes: r.notes,
      archived: parseBool(r.archived),
      updatedAt: r.updatedAt,
      updatedBy: r.updatedBy,
    }));
}

export function parseProjects(values: string[][]): Project[] {
  return parseTable(values, "projekty")
    .filter((r) => r.acronym !== "")
    .map((r) => ({
      rowNumber: Number(r.__row),
      acronym: r.acronym,
      fullName: r.fullName,
      academicYear: r.academicYear,
      term: r.term,
      coordinator: r.coordinator,
      archived: parseBool(r.archived),
    }));
}

export function parseContacts(values: string[][]): Contact[] {
  return parseTable(values, "kontakty")
    .filter((r) => r.company !== "")
    .map((r) => ({
      rowNumber: Number(r.__row),
      id: r.id,
      company: r.company,
      project: r.project,
      date: normalizeDate(r.date),
      contactedBy: r.contactedBy,
      status: parseStatus(r.status),
      statusRaw: r.status,
      usedContact: r.usedContact,
      cooperationType: r.cooperationType,
      value: r.value,
      benefits: r.benefits,
      interests: r.interests,
      concerns: r.concerns,
      afterNotes: r.afterNotes,
      updatedAt: r.updatedAt,
      updatedBy: r.updatedBy,
    }));
}

export function parseAccess(values: string[][]): AccessEntry[] {
  const entries: AccessEntry[] = [];
  for (const r of parseTable(values, "dostep")) {
    const role = r.role.toLowerCase();
    const known = role === "zablokowany" || (role !== "przegladajacy" && (ROLES as readonly string[]).includes(role));
    if (!r.email || !known) continue;
    entries.push({ email: r.email.toLowerCase(), role: role as AccessEntry["role"] });
  }
  return entries;
}

export function parseSettings(values: string[][]): Record<string, string> {
  const settings: Record<string, string> = {};
  for (const r of parseTable(values, "ustawienia")) {
    if (r.key) settings[r.key] = r.value;
  }
  return settings;
}

export function parseProposals(values: string[][]): Proposal[] {
  return parseTable(values, "zgloszenia")
    .filter((r) => r.company !== "")
    .map((r) => ({
      rowNumber: Number(r.__row),
      id: r.id,
      time: r.time,
      author: r.author,
      company: r.company,
      industry: r.industry,
      contactPerson: r.contactPerson,
      contact: r.contact,
      project: r.project,
      note: r.note,
      status: (PROPOSAL_STATUSES as readonly string[]).includes(r.status.trim()) ? (r.status.trim() as ProposalStatus) : "nowe",
      reason: r.reason,
      reviewedBy: r.reviewedBy,
    }));
}

export function parsePersons(values: string[][]): Person[] {
  return parseTable(values, "osoby")
    .filter((r) => r.name !== "" && r.company !== "")
    .map((r) => ({
      rowNumber: Number(r.__row),
      id: r.id,
      company: r.company,
      name: r.name,
      role: r.role,
      email: r.email,
      phone: r.phone,
      notes: r.notes,
      updatedAt: r.updatedAt,
      updatedBy: r.updatedBy,
    }));
}
