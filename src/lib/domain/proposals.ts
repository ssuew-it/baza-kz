import type { Proposal } from "@/lib/sheets/schema";
import type { CompanyInput } from "@/lib/validation";

/** Proposals still waiting for an editor, oldest first (first come, first served). */
export function pendingProposals(list: Proposal[]): Proposal[] {
  return list.filter((p) => p.status === "nowe").sort((a, b) => a.time.localeCompare(b.time));
}

/** Prefill for the "new company" form when an editor accepts a proposal. */
export function proposalToCompanyValues(p: Proposal): CompanyInput {
  const origin = `Zgłoszenie ${p.id} od ${p.author}${p.project ? ` (projekt ${p.project})` : ""}`;
  return {
    name: p.company,
    industry: p.industry,
    logo: "",
    website: "",
    contactPerson: p.contactPerson,
    email: "",
    phone: "",
    otherContacts: p.contact,
    mediapack: "",
    longTerm: false,
    caretaker: "",
    learners: [],
    brandGuidelines: "",
    notes: p.note ? `${origin}: ${p.note}` : origin,
  };
}
