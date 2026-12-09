import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ContactForm } from "@/components/forms/ContactForm";
import { CardSkeleton } from "@/components/Skeletons";
import { requireEditorPage } from "@/lib/auth/session";
import { activeCompanies, companyByName, companyRef } from "@/lib/domain/queries";
import { getSnapshot } from "@/lib/sheets/snapshot";

async function EditContact({ params }: { params: Promise<{ id: string }> }) {
  await requireEditorPage();
  const { id } = await params;
  const s = await getSnapshot();
  const contact = s.contacts.find((c) => c.id === decodeURIComponent(id));
  if (!contact) notFound();
  const company = companyByName(s, contact.company);
  const projects = s.projects.filter((p) => !p.archived || p.acronym === contact.project).map((p) => p.acronym);
  return (
    <>
      <h1 className="page-title">
        Edycja wpisu: {contact.company} · {contact.project}
      </h1>
      <ContactForm
        contactId={contact.id}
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
