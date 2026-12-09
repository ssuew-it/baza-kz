import { Suspense } from "react";
import { CompanyForm } from "@/components/forms/CompanyForm";
import { CardSkeleton } from "@/components/Skeletons";
import { requireEditorPage } from "@/lib/auth/session";
import { proposalToCompanyValues } from "@/lib/domain/proposals";
import { companyRef, industriesOf } from "@/lib/domain/queries";
import { readProposals } from "@/lib/proposals";
import { getSnapshot } from "@/lib/sheets/snapshot";

async function Guarded({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireEditorPage();
  const { zgloszenie } = await searchParams;
  const s = await getSnapshot();
  const existing = s.companies.map((c) => ({ name: c.name, ref: companyRef(c) }));
  const proposal =
    typeof zgloszenie === "string" ? (await readProposals()).find((p) => p.id === zgloszenie && p.status === "nowe") : undefined;
  const prefill = proposal ? proposalToCompanyValues(proposal) : undefined;
  return (
    <>
      {proposal && (
        <p className="subhead" style={{ marginTop: -8, marginBottom: 20 }}>
          Ze zgłoszenia {proposal.id} od {proposal.author}. Sprawdź dane i uzupełnij, czego brakuje.
        </p>
      )}
      <CompanyForm
        companyRef={null}
        cancelHref={proposal ? "/zgloszenia" : "/baza"}
        existing={existing}
        industries={industriesOf(s)}
        initial={prefill?.company}
        initialPersons={prefill?.persons}
        proposalId={proposal?.id}
      />
    </>
  );
}

export default function NewCompanyPage({ searchParams }: PageProps<"/firma/nowa">) {
  return (
    <div className="enter">
      <header className="page-head">
        <p className="eyebrow">Baza kontaktów</p>
        <h1 className="large-title">Nowa firma</h1>
      </header>
      <Suspense fallback={<CardSkeleton />}>
        <Guarded searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
