import type { Company, Contact, Project, Snapshot } from "@/lib/sheets/schema";

const company = (over: Partial<Company>): Company => ({
  rowNumber: 2,
  id: "",
  name: "",
  industry: "",
  logo: "",
  website: "",
  contactPerson: "",
  email: "",
  phone: "",
  otherContacts: "",
  mediapack: "",
  longTerm: false,
  caretaker: "",
  learners: [],
  brandGuidelines: "",
  notes: "",
  archived: false,
  updatedAt: "",
  updatedBy: "",
  ...over,
});

const contact = (over: Partial<Contact>): Contact => ({
  rowNumber: 2,
  id: "",
  company: "",
  project: "",
  date: "",
  contactedBy: "",
  status: null,
  statusRaw: "",
  usedContact: "",
  cooperationType: "",
  value: "",
  benefits: "",
  interests: "",
  concerns: "",
  afterNotes: "",
  updatedAt: "",
  updatedBy: "",
  ...over,
});

const project = (over: Partial<Project>): Project => ({
  rowNumber: 2,
  acronym: "",
  fullName: "",
  academicYear: "2026/27",
  term: "",
  coordinator: "",
  archived: false,
  ...over,
});

export const fixture: Snapshot = {
  companies: [
    company({
      rowNumber: 2, id: "F-0001", name: "ORLEN S.A.", industry: "paliwa",
      email: "sponsoring@orlen.example", phone: "+48 111 222 333", otherContacts: "jan@orlen.example",
    }),
    company({ rowNumber: 3, id: "", name: "Firma Bez ID", industry: "gastronomia" }),
    company({ rowNumber: 4, id: "F-0003", name: "Stara Firma", archived: true }),
    company({
      rowNumber: 5, id: "F-0004", name: "Bank Długi", industry: "bankowość", longTerm: true,
      caretaker: "Zuzanna B.", learners: ["Ania Nowak", "Jan Kowalski"],
    }),
  ],
  projects: [
    project({ rowNumber: 2, acronym: "DA26", fullName: "Dni Adaptacyjne" }),
    project({ rowNumber: 3, acronym: "JWK26", fullName: "Juwenalia" }),
    project({ rowNumber: 4, acronym: "TWE26", fullName: "Targi" }),
  ],
  contacts: [
    contact({ rowNumber: 2, id: "K-0001", company: "  orlen s.a. ", project: "JWK26", date: "2026-03-05", status: "Udana współpraca", statusRaw: "Udana współpraca", usedContact: "sponsoring@orlen.example" }),
    contact({ rowNumber: 3, id: "K-0002", company: "ORLEN S.A.", project: "DA26", date: "2026-10-01", status: "Brak odpowiedzi", statusRaw: "Brak odpowiedzi" }),
    contact({ rowNumber: 4, id: "K-0003", company: "ORLEN S.A.", project: "TWE26", date: "", status: null, statusRaw: "???" }),
    contact({ rowNumber: 5, id: "K-0004", company: "Bank Długi", project: "XX99", date: "2026-01-10", status: "Udana współpraca", statusRaw: "Udana współpraca" }),
    contact({ rowNumber: 6, id: "K-0005", company: "Firma Bez ID", project: "DA26", date: "2026-09-01", status: "Nie jest zainteresowany", statusRaw: "Nie jest zainteresowany" }),
    contact({ rowNumber: 7, id: "K-0006", company: "Nieistniejąca", project: "DA26", date: "2026-09-02" }),
  ],
  access: [{ email: "zuza@samorzad.ue.wroc.pl", role: "admin" }],
  settings: { limit_odsloniec: "20" },
};
