import { notFound } from "next/navigation";
import { Suspense } from "react";
import { setCompanyArchived } from "@/app/actions/companies";
import { CompanyForm } from "@/components/forms/CompanyForm";
import { CardSkeleton } from "@/components/Skeletons";
import { requireEditorPage } from "@/lib/auth/session";
import { companyByRef, companyRef } from "@/lib/domain/queries";
import { appendLog } from "@/lib/log";
import { REVEAL_ACTION } from "@/lib/reveal";
import { getSnapshot } from "@/lib/sheets/snapshot";

async function EditCompany({ params }: { params: Promise<{ ref: string }> }) {
  const user = await requireEditorPage();
  const { ref } = await params;
  const company = companyByRef(await getSnapshot(), decodeURIComponent(ref));
  if (!company) notFound();
  const cref = companyRef(company);
  // The form is prefilled with contact details, so opening it counts as a reveal.
  await appendLog(user.email, REVEAL_ACTION, `${company.id || company.name} (edycja)`);

  return (
    <>
      <h1 className="page-title">Edycja: {company.name}</h1>
      <CompanyForm
        companyRef={cref}
        cancelHref={`/firma/${encodeURIComponent(cref)}`}
        initial={{
          name: company.name,
          industry: company.industry,
          logo: company.logo,
          website: company.website,
          contactPerson: company.contactPerson,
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
      <form
        style={{ marginTop: 24 }}
        action={async () => {
          "use server";
          await setCompanyArchived(cref, !company.archived);
        }}
      >
        <button type="submit" className="btn btn-small">
          {company.archived ? "Przywróć firmę z archiwum" : "Archiwizuj firmę (zniknie z bazy, dane zostaną w arkuszu)"}
        </button>
      </form>
    </>
  );
}

export default function EditCompanyPage({ params }: PageProps<"/firma/[ref]/edycja">) {
  return (
    <>
      <p className="eyebrow">Baza KZ</p>
      <Suspense fallback={<CardSkeleton />}>
        <EditCompany params={params} />
      </Suspense>
    </>
  );
}
