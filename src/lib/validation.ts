import { normName } from "@/lib/domain/ids";
import { findSimilar } from "@/lib/domain/similar";
import { COOPERATION_TYPES, GENERAL_PROJECT, STATUSES, type Snapshot } from "@/lib/sheets/schema";
import type { PersonInput } from "@/lib/domain/persons";

export type Errors = Record<string, string>;
export type Validation<T> = { ok: true; data: T } | { ok: false; errors: Errors };

const text = (fd: FormData, key: string, max = 2000) => String(fd.get(key) ?? "").trim().slice(0, max);
const isUrl = (s: string) => /^https?:\/\/[^\s]+$/i.test(s);

function urlField(fd: FormData, key: string, errors: Errors): string {
  const value = text(fd, key, 500);
  if (value && !isUrl(value)) errors[key] = "Wklej pełny link zaczynający się od https://";
  return value;
}

export type CompanyInput = {
  name: string;
  industry: string;
  logo: string;
  website: string;
  email: string;
  phone: string;
  otherContacts: string;
  mediapack: string;
  longTerm: boolean;
  caretaker: string;
  learners: string[];
  brandGuidelines: string;
  notes: string;
};

export function validateCompany(fd: FormData, s: Snapshot, opts: { currentName?: string } = {}): Validation<CompanyInput> {
  const errors: Errors = {};
  const name = text(fd, "name", 120);
  if (!name) errors.name = "Podaj nazwę firmy.";
  else if (
    normName(name) !== normName(opts.currentName ?? "") &&
    s.companies.some((c) => normName(c.name) === normName(name))
  ) {
    errors.name = "Firma o tej nazwie już jest w bazie.";
  } else if (fd.get("confirmDistinct") !== "on") {
    const similar = findSimilar(s.companies, name, { excludeName: opts.currentName });
    if (similar.length > 0) {
      errors.name = `Podobna firma jest już w bazie: ${similar.map((c) => c.name).join(", ")}. Jeśli to inna firma, zaznacz potwierdzenie poniżej.`;
    }
  }
  const email = text(fd, "email", 200);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "To nie wygląda na adres e-mail.";

  const data: CompanyInput = {
    name,
    industry: text(fd, "industry", 120),
    logo: urlField(fd, "logo", errors),
    website: urlField(fd, "website", errors),
    email,
    phone: text(fd, "phone", 100),
    otherContacts: text(fd, "otherContacts", 1000),
    mediapack: urlField(fd, "mediapack", errors),
    longTerm: fd.get("longTerm") === "on",
    caretaker: text(fd, "caretaker", 200),
    learners: text(fd, "learners", 500)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    brandGuidelines: text(fd, "brandGuidelines"),
    notes: text(fd, "notes"),
  };
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}

export type ContactInput = {
  company: string;
  project: string;
  date: string;
  contactedBy: string;
  status: string;
  usedContact: string;
  cooperationType: string;
  value: string;
  benefits: string;
  interests: string;
  concerns: string;
  afterNotes: string;
};

export function validateContact(fd: FormData, s: Snapshot): Validation<ContactInput> {
  const errors: Errors = {};
  const companyName = text(fd, "company", 200);
  const company = s.companies.find((c) => normName(c.name) === normName(companyName) && !c.archived);
  if (!company) errors.company = "Wybierz firmę z listy.";

  const projectName = text(fd, "project", 20);
  const general = normName(projectName) === normName(GENERAL_PROJECT.acronym) ? GENERAL_PROJECT : undefined;
  const project = general ?? s.projects.find((p) => normName(p.acronym) === normName(projectName));
  if (!project) errors.project = "Wybierz projekt z listy albo „Samorząd”.";

  const date = text(fd, "date", 20);
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.date = "Podaj datę w formacie RRRR-MM-DD.";

  const status = text(fd, "status", 100);
  if (status && !STATUSES.some((st) => st.value === status)) errors.status = "Wybierz status z listy.";

  const cooperationType = text(fd, "cooperationType", 40);
  if (cooperationType && !(COOPERATION_TYPES as readonly string[]).includes(cooperationType)) {
    errors.cooperationType = "Wybierz rodzaj współpracy z listy.";
  }

  const data: ContactInput = {
    company: company?.name ?? companyName,
    project: project?.acronym ?? projectName,
    date,
    contactedBy: text(fd, "contactedBy", 200),
    status,
    usedContact: text(fd, "usedContact", 500),
    cooperationType,
    value: text(fd, "value", 500),
    benefits: text(fd, "benefits"),
    interests: text(fd, "interests"),
    concerns: text(fd, "concerns"),
    afterNotes: text(fd, "afterNotes"),
  };
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}

export type ProjectInput = { acronym: string; fullName: string; academicYear: string; term: string; coordinator: string };

export function validateProject(fd: FormData, s: Snapshot): Validation<ProjectInput> {
  const errors: Errors = {};
  const acronym = text(fd, "acronym", 20);
  if (!/^[A-Z]{1,6}\d{2}$/.test(acronym)) errors.acronym = "Akronim to wielkie litery i dwie cyfry roku, np. JWK26.";
  else if (s.projects.some((p) => p.acronym === acronym)) errors.acronym = "Projekt o tym akronimie już istnieje.";
  const data: ProjectInput = {
    acronym,
    fullName: text(fd, "fullName", 200),
    academicYear: text(fd, "academicYear", 20),
    term: text(fd, "term", 100),
    coordinator: text(fd, "coordinator", 200),
  };
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}

export type ProposalInput = { company: string; industry: string; contactPerson: string; contact: string; project: string; note: string };

export function validateProposal(fd: FormData): Validation<ProposalInput> {
  const data: ProposalInput = {
    company: text(fd, "company", 120),
    industry: text(fd, "industry", 120),
    contactPerson: text(fd, "contactPerson", 300),
    contact: text(fd, "contact", 500),
    project: text(fd, "project", 40),
    note: text(fd, "note", 1000),
  };
  if (!data.company) return { ok: false, errors: { company: "Podaj nazwę firmy." } };
  return { ok: true, data };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Repeated `person.*` fields from the company form, in order; fully empty rows are dropped. */
export function validatePersons(fd: FormData): Validation<PersonInput[]> {
  const col = (k: string) => fd.getAll(`person.${k}`).map((v) => String(v ?? "").trim());
  const [ids, names, roles, emails, phones, notes] = ["id", "name", "role", "email", "phone", "notes"].map(col);
  const errors: Errors = {};
  const data: PersonInput[] = [];
  names.forEach((_, i) => {
    const p: PersonInput = {
      id: (ids[i] ?? "").slice(0, 20),
      name: (names[i] ?? "").slice(0, 200),
      role: (roles[i] ?? "").slice(0, 200),
      email: (emails[i] ?? "").slice(0, 200),
      phone: (phones[i] ?? "").slice(0, 100),
      notes: (notes[i] ?? "").slice(0, 1000),
    };
    if (!p.name && !p.role && !p.email && !p.phone && !p.notes) return;
    if (!p.name) errors[`person.${i}.name`] = "Podaj imię i nazwisko albo usuń tę osobę.";
    if (p.email && !EMAIL_RE.test(p.email)) errors[`person.${i}.email`] = "To nie wygląda na adres e-mail.";
    data.push(p);
  });
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}
