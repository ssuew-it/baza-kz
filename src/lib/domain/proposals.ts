import type { Proposal } from "@/lib/sheets/schema";
import type { CompanyInput } from "@/lib/validation";
import { splitContact, type PersonInput } from "./persons";

/** Proposals still waiting for an editor, oldest first (first come, first served). */
export function pendingProposals(list: Proposal[]): Proposal[] {
  return list.filter((p) => p.status === "nowe").sort((a, b) => a.time.localeCompare(b.time));
}

/** Prefill for the "new company" form when an editor accepts a proposal. */
export function proposalToCompanyValues(p: Proposal): { company: CompanyInput; persons: PersonInput[] } {
  const origin = `Zgłoszenie ${p.id} od ${p.author}${p.project ? ` (projekt ${p.project})` : ""}`;
  const contact = splitContact(p.contact);
  const persons: PersonInput[] =
    p.contactPerson || p.contact
      ? [{ id: "", name: p.contactPerson, role: "", email: contact.email, phone: contact.phone, notes: contact.rest }]
      : [];
  return {
    company: {
      name: p.company,
      industry: p.industry,
      logo: "",
      website: "",
      email: "",
      phone: "",
      otherContacts: "",
      mediapack: "",
      longTerm: false,
      caretaker: "",
      learners: [],
      brandGuidelines: "",
      notes: p.note ? `${origin}: ${p.note}` : origin,
    },
    persons,
  };
}
