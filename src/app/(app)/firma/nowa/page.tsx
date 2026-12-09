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
    <>
      <p className="eyebrow">Baza KZ</p>
      <h1 className="page-title">Nowa firma</h1>
      <Suspense fallback={<CardSkeleton />}>
        <Guarded />
      </Suspense>
    </>
  );
}
