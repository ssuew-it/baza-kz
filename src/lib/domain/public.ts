import type { Company, Contact } from "@/lib/sheets/schema";

export type PublicCompany = Omit<Company, "email" | "phone" | "otherContacts">;
export type PublicContact = Omit<Contact, "usedContact">;

/** Allowlist copy — new sensitive columns stay private by default. */
export function toPublicCompany(c: Company): PublicCompany {
  return {
    rowNumber: c.rowNumber,
    id: c.id,
    name: c.name,
    industry: c.industry,
    logo: c.logo,
    website: c.website,
    contactPerson: c.contactPerson,
    mediapack: c.mediapack,
    longTerm: c.longTerm,
    caretaker: c.caretaker,
    learners: c.learners,
    brandGuidelines: c.brandGuidelines,
    notes: c.notes,
    archived: c.archived,
    updatedAt: c.updatedAt,
    updatedBy: c.updatedBy,
  };
}

export function toPublicContact(c: Contact): PublicContact {
  return {
    rowNumber: c.rowNumber,
    id: c.id,
    company: c.company,
    project: c.project,
    date: c.date,
    contactedBy: c.contactedBy,
    status: c.status,
    statusRaw: c.statusRaw,
    cooperationType: c.cooperationType,
    value: c.value,
    benefits: c.benefits,
    interests: c.interests,
    concerns: c.concerns,
    afterNotes: c.afterNotes,
    updatedAt: c.updatedAt,
    updatedBy: c.updatedBy,
  };
}
