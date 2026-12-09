import Link from "next/link";
import { ChevronLeft, CircleCheck } from "lucide-react";
import { Suspense } from "react";
import { ProposalForm } from "@/components/forms/ProposalForm";
import { CardSkeleton } from "@/components/Skeletons";
import { requireUser } from "@/lib/auth/session";
import { readProposals } from "@/lib/proposals";
import { getSnapshot } from "@/lib/sheets/snapshot";

const STATUS_TEXT = { nowe: "czeka na edytora", przyjęte: "przyjęte do bazy", odrzucone: "odrzucone" } as const;

async function NewProposal({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser();
  const sent = (await searchParams).wyslano === "1";
  const s = await getSnapshot();
  const projects = s.projects.filter((p) => !p.archived).map((p) => p.acronym);
  const mine = (await readProposals().catch(() => []))
    .filter((p) => p.author.toLowerCase() === user.email.toLowerCase())
    .sort((a, b) => b.time.localeCompare(a.time))
    .slice(0, 10);

  return (
    <div style={{ display: "grid", gap: 28, maxWidth: 720 }}>
      {sent && (
        <div className="banner banner-info" role="status">
          <CircleCheck aria-hidden="true" />
          <div>
            <strong>Wysłane.</strong> Edytorzy dostali powiadomienie. Status zgłoszenia zobaczysz poniżej.
          </div>
        </div>
      )}
      <ProposalForm key={sent ? "sent" : "new"} projects={projects} />
      {mine.length > 0 && (
        <section className="group">
          <h2 className="group-title">Twoje zgłoszenia</h2>
          <div className="group-body card">
            {mine.map((p) => (
              <div key={p.id} className="list-row">
                <span className="grow">
                  <span className="headline">{p.company}</span>
                  <span className="footnote" style={{ display: "block" }}>
                    {STATUS_TEXT[p.status]}
                    {p.status === "odrzucone" && p.reason && ` · ${p.reason}`}
                  </span>
                </span>
              </div>
            ))}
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
        <p className="eyebrow">Znasz firmę, która może nam pomóc?</p>
        <h1 className="large-title">Zgłoś kontakt</h1>
      </header>
      <Suspense fallback={<CardSkeleton />}>
        <NewProposal searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
