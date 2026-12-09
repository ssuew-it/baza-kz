import Link from "next/link";
import { ChevronLeft, Plus } from "lucide-react";
import { Suspense } from "react";
import { RejectProposal } from "@/components/forms/ProposalForm";
import { formatDate } from "@/components/HistoryItem";
import { CardSkeleton } from "@/components/Skeletons";
import { requireEditorPage } from "@/lib/auth/session";
import { pendingProposals } from "@/lib/domain/proposals";
import { companyRef } from "@/lib/domain/queries";
import { findSimilar } from "@/lib/domain/similar";
import { readProposals } from "@/lib/proposals";
import { getSnapshot } from "@/lib/sheets/snapshot";
import type { ReactNode } from "react";

const day = (iso: string) => formatDate(iso.slice(0, 10));

function Fact({ label, children }: { label: string; children: ReactNode }) {
  if (!children) return null;
  return (
    <div className="kv">
      <dt>{label}</dt>
      <dd className="prose-block">{children}</dd>
    </div>
  );
}

async function Proposals() {
  await requireEditorPage();
  const [all, s] = await Promise.all([readProposals(), getSnapshot()]);
  const pending = pendingProposals(all);
  const handled = all.filter((p) => p.status !== "nowe").sort((a, b) => b.time.localeCompare(a.time)).slice(0, 20);

  return (
    <div style={{ display: "grid", gap: 28, maxWidth: 760 }}>
      <section className="group">
        <h2 className="group-title">Do rozpatrzenia · {pending.length}</h2>
        {pending.length === 0 ? (
          <div className="empty card">
            <strong>Wszystko rozpatrzone</strong>
            <span>Nowe zgłoszenia pojawią się tutaj. Włącz powiadomienia w Ustawieniach, żeby wiedzieć od razu.</span>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {pending.map((p) => {
              const similar = findSimilar(s.companies, p.company);
              return (
                <article key={p.id} className="card proposal">
                  <header className="proposal-head">
                    <div>
                      <h3 className="headline" style={{ margin: 0 }}>
                        {p.company}
                      </h3>
                      <p className="footnote" style={{ margin: "2px 0 0" }}>
                        {[p.industry, p.author, p.time && day(p.time)].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    {p.project && <span className="project-tag">{p.project}</span>}
                  </header>
                  {similar.length > 0 && (
                    <p className="similar" role="note">
                      Podobne w bazie:{" "}
                      {similar.map((c, i) => (
                        <span key={c.name}>
                          {i > 0 && ", "}
                          <Link href={`/firma/${encodeURIComponent(companyRef(c))}`}>{c.name}</Link>
                        </span>
                      ))}
                    </p>
                  )}
                  <dl className="kv-grid">
                    <Fact label="Osoba kontaktowa">{p.contactPerson}</Fact>
                    <Fact label="Kontakt">{p.contact}</Fact>
                    <Fact label="Notatka">{p.note}</Fact>
                  </dl>
                  <div className="actions">
                    <Link className="btn btn-filled btn-sm" href={`/firma/nowa?zgloszenie=${encodeURIComponent(p.id)}`}>
                      <Plus aria-hidden="true" />
                      Dodaj do bazy
                    </Link>
                    <RejectProposal id={p.id} />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {handled.length > 0 && (
        <section className="group">
          <h2 className="group-title">Ostatnio rozpatrzone</h2>
          <div className="group-body card">
            {handled.map((p) => (
              <div key={p.id} className="list-row">
                <span className="grow">
                  <span className="headline">{p.company}</span>
                  <span className="footnote" style={{ display: "block" }}>
                    {p.status === "przyjęte" ? "Przyjęte" : "Odrzucone"}
                    {p.reason && ` · ${p.reason}`} · {p.reviewedBy}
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

export default function ProposalsPage() {
  return (
    <div className="enter">
      <Link href="/baza" className="back">
        <ChevronLeft aria-hidden="true" />
        Baza
      </Link>
      <header className="page-head">
        <p className="eyebrow">Kontakty od działaczy</p>
        <h1 className="large-title">Zgłoszenia</h1>
      </header>
      <Suspense fallback={<CardSkeleton />}>
        <Proposals />
      </Suspense>
    </div>
  );
}
