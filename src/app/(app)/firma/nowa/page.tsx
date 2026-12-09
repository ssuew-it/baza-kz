import { Suspense } from "react";
import { CompanyForm } from "@/components/forms/CompanyForm";
import { CardSkeleton } from "@/components/Skeletons";
import { requireEditorPage } from "@/lib/auth/session";
import { companyRef } from "@/lib/domain/queries";
import { getSnapshot } from "@/lib/sheets/snapshot";

async function Guarded() {
  await requireEditorPage();
  const existing = (await getSnapshot()).companies.map((c) => ({ name: c.name, ref: companyRef(c) }));
  return <CompanyForm companyRef={null} cancelHref="/baza" existing={existing} />;
}

export default function NewCompanyPage() {
  return (
    <div className="enter">
      <header className="page-head">
        <p className="eyebrow">Baza kontaktów</p>
        <h1 className="large-title">Nowa firma</h1>
      </header>
      <Suspense fallback={<CardSkeleton />}>
        <Guarded />
      </Suspense>
    </div>
  );
}
