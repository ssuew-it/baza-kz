import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArchiveToggle } from "@/components/ArchiveToggle";
import { CompanyForm } from "@/components/forms/CompanyForm";
import { FormSkeleton } from "@/components/Skeletons";
import { requireEditorPage } from "@/lib/auth/session";
import { personKey, personsOf } from "@/lib/domain/persons";
import { companyByRef, companyRef, industriesOf } from "@/lib/domain/queries";
import { appendLog } from "@/lib/log";
import { REVEAL_ACTION } from "@/lib/reveal";
import { getFreshSnapshot } from "@/lib/sheets/snapshot";

async function EditCompany({ params }: { params: Promise<{ ref: string }> }) {
  const user = await requireEditorPage();
  const { ref } = await params;
  const snapshot = await getFreshSnapshot();
  const company = companyByRef(snapshot, decodeURIComponent(ref));
  if (!company) notFound();
  const cref = companyRef(company);
  // The form is prefilled with contact details, so opening it counts as a reveal.
  await appendLog(user.email, REVEAL_ACTION, `${company.id || company.name} (edycja)`);

  return (
    <>
      <header className="page-head">
        <p className="eyebrow">Edycja firmy</p>
        <h1 className="large-title">{company.name}</h1>
      </header>
      <CompanyForm
        companyRef={cref}
        cancelHref={`/firma/${encodeURIComponent(cref)}`}
        existing={snapshot.companies.map((c) => ({ name: c.name, ref: companyRef(c) }))}
        industries={industriesOf(snapshot)}
        initialPersons={personsOf(snapshot, company).map((p) => ({ id: personKey(p), name: p.name, role: p.role, email: p.email, phone: p.phone, notes: p.notes }))}
        initial={{
          name: company.name,
          industry: company.industry,
          logo: company.logo,
          website: company.website,
          email: company.email,
          phone: company.phone,
          otherContacts: company.otherContacts,
          mediapack: company.mediapack,
          longTerm: company.longTerm,
          caretaker: company.caretaker,
          learners: company.learners,
          brandGuidelines: company.brandGuidelines,
          notes: company.notes,
        }}
      />
      <section className="group" style={{ marginTop: 32 }}>
        <h2 className="group-title">Archiwum</h2>
        <div className="card" style={{ borderRadius: 16, padding: 16 }}>
          <p className="footnote" style={{ margin: "0 0 12px" }}>
            {company.archived
              ? "Firma jest w archiwum. Przywróć ją, jeśli ma znów być widoczna w bazie."
              : "Firma zniknie z bazy, ale jej dane i historia zostaną w arkuszu. Możesz ją później przywrócić."}
          </p>
          <ArchiveToggle companyRef={cref} archived={company.archived} />
        </div>
      </section>
    </>
  );
}

export default function EditCompanyPage({ params }: PageProps<"/firma/[ref]/edycja">) {
  return (
    <div className="enter">
      <Suspense fallback={<FormSkeleton />}>
        <EditCompany params={params} />
      </Suspense>
    </div>
  );
}
