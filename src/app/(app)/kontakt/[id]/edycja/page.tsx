import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ContactForm } from "@/components/forms/ContactForm";
import { CardSkeleton } from "@/components/Skeletons";
import { requireEditorPage } from "@/lib/auth/session";
import { activeCompanies, companyByName, companyRef, contactByRef, contactRef } from "@/lib/domain/queries";
import { appendLog } from "@/lib/log";
import { REVEAL_ACTION } from "@/lib/reveal";
import { getSnapshot } from "@/lib/sheets/snapshot";

async function EditContact({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireEditorPage();
  const { id } = await params;
  const s = await getSnapshot();
  const contact = contactByRef(s.contacts, decodeURIComponent(id));
  if (!contact) notFound();
  const company = companyByName(s, contact.company);
  // The form is prefilled with the used contact, so opening it counts as a reveal.
  if (contact.usedContact) await appendLog(user.email, REVEAL_ACTION, `${contactRef(contact)} (edycja)`);
  const projects = s.projects.filter((p) => !p.archived || p.acronym === contact.project).map((p) => p.acronym);
  return (
    <>
      <h1 className="page-title">
        Edycja wpisu: {contact.company} · {contact.project}
      </h1>
      <ContactForm
        contactId={contactRef(contact)}
        initial={{ ...contact, status: contact.status ?? "" }}
        companies={activeCompanies(s).map((c) => c.name)}
        projects={projects}
        cancelHref={company ? `/firma/${encodeURIComponent(companyRef(company))}` : "/baza"}
      />
    </>
  );
}

export default function EditContactPage({ params }: PageProps<"/kontakt/[id]/edycja">) {
  return (
    <>
      <p className="eyebrow">Historia kontaktu</p>
      <Suspense fallback={<CardSkeleton />}>
        <EditContact params={params} />
      </Suspense>
    </>
  );
}
