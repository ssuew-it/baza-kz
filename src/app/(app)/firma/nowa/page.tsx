import { Suspense } from "react";
import { CompanyForm } from "@/components/forms/CompanyForm";
import { CardSkeleton } from "@/components/Skeletons";
import { requireEditorPage } from "@/lib/auth/session";

async function Guarded() {
  await requireEditorPage();
  return <CompanyForm companyRef={null} cancelHref="/baza" />;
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
