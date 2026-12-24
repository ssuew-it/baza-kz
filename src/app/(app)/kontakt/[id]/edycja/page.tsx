import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ContactForm } from "@/components/forms/ContactForm";
import { FormSkeleton } from "@/components/Skeletons";
import { requireEditorPage } from "@/lib/auth/session";
import { activeCompanies, companyByName, companyRef, contactByRef, contactRef } from "@/lib/domain/queries";
import { appendLog } from "@/lib/log";
import { REVEAL_ACTION } from "@/lib/reveal";
import { getFreshSnapshot } from "@/lib/sheets/snapshot";

async function EditContact({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireEditorPage();
  const { id } = await params;
  const s = await getFreshSnapshot();
  const contact = contactByRef(s.contacts, decodeURIComponent(id));
  if (!contact) notFound();
  const company = companyByName(s, contact.company);
  // The form is prefilled with the used contact, so opening it counts as a reveal.
  if (contact.usedContact) await appendLog(user.email, REVEAL_ACTION, `${contactRef(contact)} (edycja)`);
  const projects = s.projects.filter((p) => !p.archived || p.acronym === contact.project).map((p) => p.acronym);
  return (
    <>
      <header className="page-head">
        <p className="eyebrow">Edycja wpisu · {contact.project}</p>
        <h1 className="large-title">{contact.company}</h1>
      </header>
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
    <div className="enter">
      <Suspense fallback={<FormSkeleton />}>
        <EditContact params={params} />
      </Suspense>
    </div>
  );
}
