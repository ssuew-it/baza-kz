import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { CompanyLogo } from "@/components/CompanyLogo";
import { HistoryItem } from "@/components/HistoryItem";
import { OrphanWarning } from "@/components/OrphanWarning";
import { RevealButton } from "@/components/RevealButton";
import { CardSkeleton } from "@/components/Skeletons";
import { requireUser } from "@/lib/auth/session";
import { roleAtLeast } from "@/lib/auth/domain";
import { toPublicCompany, toPublicContact } from "@/lib/domain/public";
import { companyByRef, companyHistory, companyRef } from "@/lib/domain/queries";
import { getSnapshot } from "@/lib/sheets/snapshot";

function Fact({ label, children }: { label: string; children: ReactNode }) {
  if (children === "" || children == null) return null;
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

async function CompanyCard({ params }: { params: Promise<{ ref: string }> }) {
  const user = await requireUser();
  const { ref } = await params;
  const s = await getSnapshot();
  const found = companyByRef(s, decodeURIComponent(ref));
  if (!found || found.archived) notFound();

  const company = toPublicCompany(found);
  const rawHistory = companyHistory(s, found);
  const history = rawHistory.map(toPublicContact);
  const hasUsedContact = new Set(rawHistory.filter((c) => c.usedContact && c.id).map((c) => c.id));
  const hasContactData = Boolean(found.email || found.phone || found.otherContacts);
  const canEdit = roleAtLeast(user.role, "edytor");
  const cref = companyRef(found);
  const logoUrl = company.logo ? `/api/logo/${encodeURIComponent(cref)}` : null;

  return (
    <>
      <Link href={company.longTerm ? "/dlugoterminowe" : "/baza"} className="back">
        ← {company.longTerm ? "Współprace długoterminowe" : "Baza kontaktów"}
      </Link>

      <section className="company-head" aria-labelledby="company-name">
        <div className="company-id">
          <CompanyLogo name={company.name} src={logoUrl} large />
          <div>
            {company.longTerm && <p className="eyebrow" style={{ margin: 0 }}>Współpraca długoterminowa</p>}
            <h1 id="company-name" className="company-name">
              {company.name}
            </h1>
            {company.industry && <p className="company-sub">{company.industry}</p>}
          </div>
        </div>

        <dl className="facts">
          <Fact label="Osoba kontaktowa">{company.contactPerson}</Fact>
          <Fact label="Strona www">
            {company.website && (
              <a href={company.website} target="_blank" rel="noopener noreferrer">
                {hostOf(company.website)}
              </a>
            )}
          </Fact>
          {hasContactData && (
            <div>
              <dt>Telefon, mail, inne kontakty</dt>
              <dd>
                <RevealButton companyRef={cref} />
              </dd>
            </div>
          )}
          <Fact label="Notatki">{company.notes && <span className="prose-block">{company.notes}</span>}</Fact>
        </dl>

        {company.longTerm && (company.caretaker || company.learners.length > 0 || company.brandGuidelines) && (
          <div className="longterm-band">
            <dl className="facts">
              <Fact label="Opiekun">{company.caretaker}</Fact>
              <Fact label="Uczą się">{company.learners.join(", ")}</Fact>
              <Fact label="Jak chcą być przedstawiani">
                {company.brandGuidelines && <span className="prose-block">{company.brandGuidelines}</span>}
              </Fact>
            </dl>
          </div>
        )}

        <div className="actions">
          {company.mediapack && (
            <a className="btn btn-stamp" href={company.mediapack} target="_blank" rel="noopener noreferrer">
              Mediapack, logotypy ↗
            </a>
          )}
          {canEdit && (
            <>
              <Link className="btn" href={`/firma/${encodeURIComponent(cref)}/edycja`}>
                Edytuj firmę
              </Link>
              <Link className="btn btn-primary" href={`/firma/${encodeURIComponent(cref)}/kontakt/nowy`}>
                + Dodaj kontakt
              </Link>
            </>
          )}
        </div>
      </section>

      <h2 className="section-title">Historia kontaktu</h2>
      {user.role === "admin" && <OrphanWarning snapshot={s} contactIds={history.map((h) => h.id)} />}
      {history.length === 0 ? (
        <div className="empty">Nie ma jeszcze żadnych kontaktów z tą firmą.</div>
      ) : (
        <div className="history">
          {history.map((contact, i) => (
            <HistoryItem
              key={contact.id || i}
              contact={contact}
              open={i === 0}
              usedContactSlot={hasUsedContact.has(contact.id) ? <RevealButton contactId={contact.id} /> : undefined}
              actions={
                canEdit && contact.id ? (
                  <Link className="btn btn-small" href={`/kontakt/${encodeURIComponent(contact.id)}/edycja`}>
                    Edytuj wpis
                  </Link>
                ) : undefined
              }
            />
          ))}
        </div>
      )}
    </>
  );
}

export default function CompanyPage({ params }: PageProps<"/firma/[ref]">) {
  return (
    <Suspense fallback={<CardSkeleton />}>
      <CompanyCard params={params} />
    </Suspense>
  );
}
