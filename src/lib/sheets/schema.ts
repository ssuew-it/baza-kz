/** Contract between the Google Sheet and the app. Header texts must match the sheet exactly. */

export const SHEETS = {
  firmy: "Firmy",
  projekty: "Projekty",
  kontakty: "Kontakty",
  osoby: "Osoby",
  dostep: "Dostęp",
  instrukcja: "Instrukcja",
  dziennik: "_Dziennik",
  push: "_Push",
  ustawienia: "_Ustawienia",
  zgloszenia: "_Zgloszenia",
} as const;

export type TabKey = Exclude<keyof typeof SHEETS, "instrukcja">;

type Column = { key: string; header: string };
const cols = <const T extends readonly Column[]>(c: T) => c;

export const HEADERS = {
  firmy: cols([
    { key: "id", header: "ID" },
    { key: "name", header: "Nazwa" },
    { key: "industry", header: "Branża" },
    { key: "logo", header: "Logo" },
    { key: "website", header: "Strona www" },
    { key: "email", header: "Mail" },
    { key: "phone", header: "Telefon" },
    { key: "otherContacts", header: "Inne kontakty" },
    { key: "mediapack", header: "Mediapack" },
    { key: "longTerm", header: "Długoterminowa" },
    { key: "caretaker", header: "Opiekun" },
    { key: "learners", header: "Uczący się" },
    { key: "brandGuidelines", header: "Wytyczne wizerunkowe" },
    { key: "notes", header: "Notatki" },
    { key: "archived", header: "Zarchiwizowana" },
    { key: "updatedAt", header: "Zmieniono" },
    { key: "updatedBy", header: "Zmienił" },
  ]),
  projekty: cols([
    { key: "acronym", header: "Akronim" },
    { key: "fullName", header: "Pełna nazwa" },
    { key: "academicYear", header: "Rok akademicki" },
    { key: "term", header: "Termin" },
    { key: "coordinator", header: "Koordynator" },
    { key: "archived", header: "Zarchiwizowana" },
  ]),
  kontakty: cols([
    { key: "id", header: "ID" },
    { key: "company", header: "Firma" },
    { key: "project", header: "Projekt" },
    { key: "date", header: "Data kontaktu" },
    { key: "contactedBy", header: "Kto kontaktował" },
    { key: "status", header: "Status" },
    { key: "usedContact", header: "Kontakt użyty" },
    { key: "cooperationType", header: "Rodzaj współpracy" },
    { key: "value", header: "Wartość współpracy" },
    { key: "benefits", header: "Świadczenia" },
    { key: "interests", header: "Co ich interesuje" },
    { key: "concerns", header: "Wątpliwości" },
    { key: "afterNotes", header: "Informacja po współpracy" },
    { key: "updatedAt", header: "Zmieniono" },
    { key: "updatedBy", header: "Zmienił" },
  ]),
  osoby: cols([
    { key: "id", header: "ID" },
    { key: "company", header: "Firma" },
    { key: "name", header: "Imię i nazwisko" },
    { key: "role", header: "Stanowisko" },
    { key: "email", header: "Mail" },
    { key: "phone", header: "Telefon" },
    { key: "notes", header: "Uwagi" },
    { key: "updatedAt", header: "Zmieniono" },
    { key: "updatedBy", header: "Zmienił" },
  ]),
  dostep: cols([
    { key: "email", header: "Mail" },
    { key: "role", header: "Rola" },
    { key: "notes", header: "Uwagi" },
  ]),
  dziennik: cols([
    { key: "time", header: "Czas" },
    { key: "email", header: "Mail" },
    { key: "action", header: "Akcja" },
    { key: "object", header: "Obiekt" },
  ]),
  push: cols([
    { key: "email", header: "Mail" },
    { key: "subscription", header: "Subskrypcja" },
    { key: "kinds", header: "Rodzaje" },
    { key: "createdAt", header: "Utworzono" },
  ]),
  ustawienia: cols([
    { key: "key", header: "Klucz" },
    { key: "value", header: "Wartość" },
  ]),
  zgloszenia: cols([
    { key: "id", header: "ID" },
    { key: "time", header: "Czas" },
    { key: "author", header: "Zgłaszający" },
    { key: "company", header: "Firma" },
    { key: "industry", header: "Branża" },
    { key: "contactPerson", header: "Osoba kontaktowa" },
    { key: "contact", header: "Kontakt" },
    { key: "project", header: "Projekt" },
    { key: "note", header: "Notatka" },
    { key: "status", header: "Status" },
    { key: "reason", header: "Powód" },
    { key: "reviewedBy", header: "Rozpatrzył" },
  ]),
} as const satisfies Record<TabKey, readonly Column[]>;

export const STATUSES = [
  { value: "Udana współpraca", color: "#B6D7A8", description: "Dogadaliśmy się, a współpraca przebiegła bez zarzutów" },
  { value: "Brak odpowiedzi", color: "#8E7CC3", description: "Firma nie odpisała ani nie oddzwoniła" },
  { value: "Zainteresowany – nie na teraz", color: "#FFD966", description: "Są zainteresowani, ale teraz nie mają budżetu, czasu albo możliwości" },
  { value: "Nie jest zainteresowany", color: "#EA9999", description: "Odpisali, że współpraca ich teraz nie interesuje" },
  { value: "BARDZO nie zainteresowany", color: "#FF0000", description: "Prosili, żeby więcej do nich nie dzwonić ani nie pisać" },
] as const;

export type StatusValue = (typeof STATUSES)[number]["value"];

export const UNKNOWN_STATUS = { value: null, color: "#BDBDBD", label: "Nieznany status" } as const;

export const COOPERATION_TYPES = ["finansowa", "barterowa", "barterowo-finansowa"] as const;

export const ROLES = ["przegladajacy", "edytor", "admin"] as const;
export type Role = (typeof ROLES)[number];

export type Company = {
  rowNumber: number;
  id: string;
  name: string;
  industry: string;
  logo: string;
  website: string;
  /** General company contact (office, switchboard); people are in the Osoby tab. */
  email: string;
  phone: string;
  otherContacts: string;
  mediapack: string;
  longTerm: boolean;
  caretaker: string;
  learners: string[];
  brandGuidelines: string;
  notes: string;
  archived: boolean;
  updatedAt: string;
  updatedBy: string;
};

export type Project = {
  rowNumber: number;
  acronym: string;
  fullName: string;
  academicYear: string;
  term: string;
  coordinator: string;
  archived: boolean;
};

export type Contact = {
  rowNumber: number;
  id: string;
  company: string;
  project: string;
  date: string;
  contactedBy: string;
  status: StatusValue | null;
  statusRaw: string;
  usedContact: string;
  cooperationType: string;
  value: string;
  benefits: string;
  interests: string;
  concerns: string;
  afterNotes: string;
  updatedAt: string;
  updatedBy: string;
};

/** `zablokowany` revokes access for someone who left, even if their Google account still works. */
export type AccessEntry = { email: string; role: Exclude<Role, "przegladajacy"> | "zablokowany" };

export type LogEntry = { time: Date; email: string; action: string; object: string };

export type PushEntry = {
  rowNumber: number;
  email: string;
  subscription: { endpoint: string; keys: { p256dh: string; auth: string } };
  kinds: string[];
  createdAt: string;
};

export const PROPOSAL_STATUSES = ["nowe", "przyjęte", "odrzucone"] as const;
export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number];

/** A contact suggested by any member; editors turn it into a company or reject it. Lives outside the snapshot. */
export type Proposal = {
  rowNumber: number;
  id: string;
  time: string;
  author: string;
  company: string;
  industry: string;
  contactPerson: string;
  contact: string;
  project: string;
  note: string;
  status: ProposalStatus;
  reason: string;
  reviewedBy: string;
};

/** A contact person at a company. Name and role are public; email, phone and notes are revealed on demand. */
export type Person = {
  rowNumber: number;
  id: string;
  company: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  notes: string;
  updatedAt: string;
  updatedBy: string;
};

/** Pseudo-project for contacts made on behalf of the whole Samorząd rather than one project. */
export const GENERAL_PROJECT = { acronym: "Samorząd", fullName: "Kontakt w imieniu Samorządu, poza projektami" } as const;

export type Snapshot = {
  companies: Company[];
  persons: Person[];
  projects: Project[];
  contacts: Contact[];
  access: AccessEntry[];
  settings: Record<string, string>;
};
