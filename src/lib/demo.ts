import type { Company, Contact, Project, Snapshot } from "@/lib/sheets/schema";

/** Local preview with fictional data. Never active in production builds. */
export function isDemo(): boolean {
  return process.env.NODE_ENV !== "production" && process.env.DEMO_MODE === "1";
}

export const DEMO_USER = { email: "demo@samorzad.ue.wroc.pl", name: "Ania Demo", role: "admin" as const };

const c = (rowNumber: number, over: Partial<Company>): Company => ({
  rowNumber, id: `F-${String(rowNumber - 1).padStart(4, "0")}`, name: "", industry: "", logo: "", website: "",
  contactPerson: "", email: "", phone: "", otherContacts: "", mediapack: "", longTerm: false, caretaker: "",
  learners: [], brandGuidelines: "", notes: "", archived: false, updatedAt: "", updatedBy: "", ...over,
});

const k = (rowNumber: number, over: Partial<Contact>): Contact => ({
  rowNumber, id: `K-${String(rowNumber - 1).padStart(4, "0")}`, company: "", project: "", date: "", contactedBy: "",
  status: null, statusRaw: "", usedContact: "", cooperationType: "", value: "", benefits: "", interests: "",
  concerns: "", afterNotes: "", updatedAt: "", updatedBy: "", ...over,
});

const p = (rowNumber: number, acronym: string, fullName: string): Project => ({
  rowNumber, acronym, fullName, academicYear: "2026/27", term: "", coordinator: "", archived: false,
});

export const DEMO_SNAPSHOT: Snapshot = {
  companies: [
    c(2, { name: "Odra Energia", industry: "energetyka", website: "https://example.com", contactPerson: "Marta Zielińska, specjalistka ds. sponsoringu", email: "m.zielinska@example.com", phone: "+48 600 100 200", mediapack: "https://drive.google.com/drive/folders/demo", longTerm: true, caretaker: "Zuzanna Kowal", learners: ["Ola Nowak", "Kuba Lis"], brandGuidelines: "Logo zawsze na białym tle. Nazwa w komunikacji: „Odra Energia — partner strategiczny Samorządu”." }),
    c(3, { name: "Kawiarnia Pod Zegarem", industry: "gastronomia", contactPerson: "Piotr Wróbel, właściciel", phone: "+48 600 300 400" }),
    c(4, { name: "Bank Dolnośląski", industry: "bankowość", contactPerson: "Joanna Mazur", email: "sponsoring@bank.example", longTerm: true, caretaker: "Michał Duda", learners: ["Ewa Sikora"] }),
    c(5, { name: "Drukarnia Świt", industry: "poligrafia", contactPerson: "Adam Krawczyk" }),
    c(6, { name: "Siłownia Atlas", industry: "sport" }),
    c(7, { name: "Kancelaria Lex & Partnerzy", industry: "prawo" }),
    c(8, { name: "Pizzeria Neapol", industry: "gastronomia" }),
    c(9, { name: "Software House Bajt", industry: "IT" }),
  ],
  projects: [p(2, "DA26", "Dni Adaptacyjne 2026"), p(3, "JWK26", "Juwenalia 2026"), p(4, "TWE26", "Targi Wiedzy i Edukacji 2026"), p(5, "ME27", "Mikołajki Ekonomiczne 2027")],
  contacts: [
    k(2, { company: "Odra Energia", project: "JWK26", date: "2026-04-10", contactedBy: "Zuzanna Kowal", status: "Udana współpraca", statusRaw: "Udana współpraca", cooperationType: "finansowa", value: "15 000 zł", benefits: "Logo na scenie głównej, 2 posty w social mediach, stoisko w strefie partnerów", interests: "Duże wydarzenia, rekrutacja stażystów", afterNotes: "Bardzo zadowoleni, chcą wrócić na kolejną edycję.", usedContact: "m.zielinska@example.com" }),
    k(3, { company: "Odra Energia", project: "DA26", date: "2026-09-15", contactedBy: "Ola Nowak", status: "Zainteresowany – nie na teraz", statusRaw: "Zainteresowany – nie na teraz", interests: "Chcą wrócić przy Juwenaliach", concerns: "Budżet na 2026 rozdysponowany" }),
    k(4, { company: "Kawiarnia Pod Zegarem", project: "DA26", date: "2026-09-02", status: "Udana współpraca", statusRaw: "Udana współpraca", cooperationType: "barterowa", value: "200 kawy", benefits: "Logo na plakacie" }),
    k(5, { company: "Bank Dolnośląski", project: "TWE26", date: "2026-03-01", status: "Udana współpraca", statusRaw: "Udana współpraca", cooperationType: "barterowo-finansowa", value: "5 000 zł + gadżety" }),
    k(6, { company: "Drukarnia Świt", project: "JWK26", date: "2026-04-02", status: "Brak odpowiedzi", statusRaw: "Brak odpowiedzi" }),
    k(7, { company: "Drukarnia Świt", project: "DA26", date: "2026-08-20", status: "Nie jest zainteresowany", statusRaw: "Nie jest zainteresowany" }),
    k(8, { company: "Siłownia Atlas", project: "JWK26", date: "2026-04-05", status: "BARDZO nie zainteresowany", statusRaw: "BARDZO nie zainteresowany", concerns: "Prosili, żeby więcej nie dzwonić." }),
    k(9, { company: "Software House Bajt", project: "TWE26", date: "2026-02-11", status: "Zainteresowany – nie na teraz", statusRaw: "Zainteresowany – nie na teraz" }),
  ],
  access: [{ email: DEMO_USER.email, role: "admin" }],
  settings: { limit_odsloniec: "20", mail_stopka: "kz@samorzad.example" },
};
