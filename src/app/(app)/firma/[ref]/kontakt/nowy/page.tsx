import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ContactForm } from "@/components/forms/ContactForm";
import { CardSkeleton } from "@/components/Skeletons";
import { requireEditorPage } from "@/lib/auth/session";
import { activeCompanies, companyByRef, companyRef } from "@/lib/domain/queries";
import { getSnapshot } from "@/lib/sheets/snapshot";

async function NewContact({ params }: { params: Promise<{ ref: string }> }) {
  await requireEditorPage();
  const { ref } = await params;
  const s = await getSnapshot();
  const company = companyByRef(s, decodeURIComponent(ref));
  if (!company) notFound();
  return (
    <>
      <h1 className="page-title">Nowy kontakt: {company.name}</h1>
      <ContactForm
        contactId={null}
        initial={{ company: company.name, date: new Date().toISOString().slice(0, 10) }}
        companies={activeCompanies(s).map((c) => c.name)}
        projects={s.projects.filter((p) => !p.archived).map((p) => p.acronym)}
        cancelHref={`/firma/${encodeURIComponent(companyRef(company))}`}
      />
    </>
  );
}

export default function NewContactPage({ params }: PageProps<"/firma/[ref]/kontakt/nowy">) {
  return (
    <>
      <p className="eyebrow">Historia kontaktu</p>
      <Suspense fallback={<CardSkeleton />}>
        <NewContact params={params} />
      </Suspense>
    </>
  );
}
