import Link from "next/link";
import { ChevronLeft, CircleCheck, Plus } from "lucide-react";
import { Suspense } from "react";
import { ProposalForm } from "@/components/forms/ProposalForm";
import { CardSkeleton } from "@/components/Skeletons";
import { requireUser } from "@/lib/auth/session";
import { activeCompanies, companyRef } from "@/lib/domain/queries";
import { readProposals } from "@/lib/proposals";
import { GENERAL_PROJECT, type Proposal } from "@/lib/sheets/schema";
import { getSnapshot } from "@/lib/sheets/snapshot";

const day = new Intl.DateTimeFormat("pl-PL", { day: "numeric", month: "short", timeZone: "Europe/Warsaw" });

function StatusPill({ p }: { p: Proposal }) {
  const label = { nowe: "Czeka na edytora", przyjęte: "W bazie", odrzucone: "Odrzucone" }[p.status];
  return <span className={`pill pill-${p.status === "nowe" ? "wait" : p.status === "przyjęte" ? "ok" : "no"}`}>{label}</span>;
}

/** "dodana jako F-0012" → company id, so an accepted proposal links to its card. */
const acceptedId = (p: Proposal) => (p.status === "przyjęte" ? /F-\d+/.exec(p.reason)?.[0] : undefined);

async function NewProposal({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser();
  const sent = (await searchParams).wyslano === "1";
  const s = await getSnapshot();
  const projects = s.projects.filter((p) => !p.archived && p.acronym !== GENERAL_PROJECT.acronym).map((p) => p.acronym);
  const existing = activeCompanies(s).map((c) => ({ name: c.name, ref: companyRef(c) }));
  const industries = [...new Set(s.companies.map((c) => c.industry.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pl"));
  const mine = (await readProposals().catch(() => []))
    .filter((p) => p.author.toLowerCase() === user.email.toLowerCase())
    .sort((a, b) => b.time.localeCompare(a.time))
    .slice(0, 10);

  return (
    <div className="proposal-page">
      {sent ? (
        <div className="card sent" role="status">
          <CircleCheck className="sent-icon" aria-hidden="true" />
          <h2 className="title-2">Dzięki, zgłoszenie poszło</h2>
          <p className="subhead">Edytorzy dostali powiadomienie. Kiedy je rozpatrzą, status zmieni się na liście poniżej.</p>
          <div className="actions" style={{ justifyContent: "center" }}>
            <Link href="/zgloszenia/nowe" className="btn btn-filled">
              <Plus aria-hidden="true" />
              Zgłoś kolejną firmę
            </Link>
            <Link href="/baza" className="btn btn-gray">
              Wróć do bazy
            </Link>
          </div>
        </div>
      ) : (
        <>
          <ol className="steps" aria-label="Co dzieje się ze zgłoszeniem">
            <li>Podajesz firmę i kontakt</li>
            <li>Edytor sprawdza, czy jej nie mamy</li>
            <li>Firma trafia do bazy</li>
          </ol>
          <ProposalForm projects={projects} existing={existing} industries={industries} />
        </>
      )}

      {mine.length > 0 && (
        <section className="group">
          <h2 className="group-title">Twoje zgłoszenia</h2>
          <div className="group-body card">
            {mine.map((p) => {
              const id = acceptedId(p);
              return (
                <div key={p.id} className="list-row">
                  <span className="grow">
                    <span className="headline">{id ? <Link href={`/firma/${id}`}>{p.company}</Link> : p.company}</span>
                    <span className="footnote" style={{ display: "block" }}>
                      {p.time && day.format(new Date(p.time))}
                      {p.status === "odrzucone" && p.reason && ` · ${p.reason}`}
                    </span>
                  </span>
                  <StatusPill p={p} />
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export default function NewProposalPage({ searchParams }: PageProps<"/zgloszenia/nowe">) {
  return (
    <div className="enter">
      <Link href="/baza" className="back">
        <ChevronLeft aria-hidden="true" />
        Baza
      </Link>
      <header className="page-head">
        <p className="eyebrow">Znasz firmę, której brakuje w bazie?</p>
        <h1 className="large-title">Zgłoś kontakt</h1>
      </header>
      <Suspense fallback={<CardSkeleton />}>
        <NewProposal searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
