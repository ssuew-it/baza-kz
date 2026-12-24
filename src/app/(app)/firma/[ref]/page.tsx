import Link from "next/link";
import { notFound } from "next/navigation";
import { Archive, ChevronLeft, FolderOpen, Globe, Pencil, PhoneOff, Plus } from "lucide-react";
import { Suspense, type ReactNode } from "react";
import { ArchiveToggle } from "@/components/ArchiveToggle";
import { CompanyContacts } from "@/components/CompanyContacts";
import { CompanyLogo } from "@/components/CompanyLogo";
import { HistoryItem } from "@/components/HistoryItem";
import { OrphanWarning } from "@/components/OrphanWarning";
import { RevealButton } from "@/components/RevealButton";
import { CompanySkeleton } from "@/components/Skeletons";
import { roleAtLeast } from "@/lib/auth/domain";
import { requireUser } from "@/lib/auth/session";
import { personsOf, toPublicPerson } from "@/lib/domain/persons";
import { toPublicCompany, toPublicContact } from "@/lib/domain/public";
import { companyByRef, companyHistory, companyRef, contactRef, doNotCall } from "@/lib/domain/queries";
import { formatDate } from "@/components/HistoryItem";
import { getSnapshot } from "@/lib/sheets/snapshot";
import { logoSrc } from "@/lib/drive";
import { safeUrl } from "@/lib/url";

function Row({ label, children, stack }: { label: string; children: ReactNode; stack?: boolean }) {
  if (children === "" || children == null || children === false) return null;
  return (
    <div className={stack ? "row row-stack" : "row"}>
      <span className="row-label">{label}</span>
      <span className="row-value">{children}</span>
    </div>
  );
}

const hostOf = (url: string) => new URL(url).hostname.replace(/^www\./, "");

async function CompanyCard({ params }: { params: Promise<{ ref: string }> }) {
  const user = await requireUser();
  const { ref } = await params;
  const s = await getSnapshot();
  const found = companyByRef(s, decodeURIComponent(ref));
  const canEdit = roleAtLeast(user.role, "edytor");
  if (!found || (found.archived && !canEdit)) notFound();

  const company = toPublicCompany(found);
  const rawHistory = companyHistory(s, found);
  const history = rawHistory.map((c) => ({ ...toPublicContact(c), ref: contactRef(c), hasUsedContact: Boolean(c.usedContact) }));
  const hasContactData = Boolean(found.email || found.phone || found.otherContacts);
  const cref = companyRef(found);
  const persons = personsOf(s, found).map(toPublicPerson);
  const logoUrl = logoSrc(cref, company.logo);
  const website = safeUrl(company.website);
  const mediapack = safeUrl(company.mediapack);
  const dnc = doNotCall(s, found);
  const showLongTerm = company.longTerm && (company.caretaker || company.learners.length > 0 || company.brandGuidelines);
  // Partners are looked after by a caretaker: missing contact details or history are not a gap worth pointing out.
  const showContacts = persons.length > 0 || hasContactData || !company.longTerm;
  const showHistory = history.length > 0 || !company.longTerm;
  const hasAside = showContacts || showLongTerm || Boolean(company.notes);

  return (
    <div className="enter">
      <Link href={company.longTerm ? "/dlugoterminowe" : "/baza"} className="back">
        <ChevronLeft aria-hidden="true" />
        {company.longTerm ? "Partnerzy" : "Baza"}
      </Link>

      {company.archived && (
        <div className="banner banner-info" role="status">
          <Archive aria-hidden="true" />
          <div>
            <strong>Firma jest w archiwum.</strong> Nie ma jej w bazie, widzą ją tylko edytorzy.
            <div style={{ marginTop: 10 }}>
              <ArchiveToggle companyRef={cref} archived />
            </div>
          </div>
        </div>
      )}

      {dnc && (
        <div className="banner banner-dnc" role="alert">
          <PhoneOff aria-hidden="true" />
          <div>
            <strong>Nie dzwonić.</strong> Firma prosiła, żeby się z nią więcej nie kontaktować.
            <div className="footnote" style={{ marginTop: 4 }}>
              {[dnc.project, dnc.date && formatDate(dnc.date), dnc.contactedBy && `kontaktował(a): ${dnc.contactedBy}`].filter(Boolean).join(" · ")}
            </div>
          </div>
        </div>
      )}

      <section className="profile card" aria-labelledby="company-name">
        <div className="profile-id">
          <CompanyLogo name={company.name} src={logoUrl} large />
          <div>
            {company.longTerm && (
              <p className="footnote" style={{ margin: "0 0 2px", fontWeight: 600, color: "var(--accent)" }}>
                Partner długoterminowy
              </p>
            )}
            <h1 id="company-name" className="profile-name">
              {company.name}
            </h1>
            {company.industry && <p className="subhead">{company.industry}</p>}
          </div>
        </div>
        <div className="actions">
          {mediapack && (
            <a className="btn btn-tinted btn-sm" href={mediapack} target="_blank" rel="noopener noreferrer">
              <FolderOpen aria-hidden="true" />
              Mediapack i logotypy
            </a>
          )}
          {website && (
            <a className="btn btn-gray btn-sm" href={website} target="_blank" rel="noopener noreferrer">
              <Globe aria-hidden="true" />
              {hostOf(website)}
            </a>
          )}
          {canEdit && (
            <>
              <Link className="btn btn-gray btn-sm" href={`/firma/${encodeURIComponent(cref)}/edycja`}>
                <Pencil aria-hidden="true" />
                Edytuj
              </Link>
              <Link className="btn btn-filled btn-sm" href={`/firma/${encodeURIComponent(cref)}/kontakt/nowy`}>
                <Plus aria-hidden="true" />
                Dodaj kontakt
              </Link>
            </>
          )}
        </div>
      </section>

      <div className={hasAside && showHistory ? "layout-2" : "layout-2 layout-single"}>
        {hasAside && (
          <aside>
            {showContacts && (
              <section className="group">
                <h2 className="group-title">{persons.length > 1 ? `Osoby kontaktowe · ${persons.length}` : "Kontakt"}</h2>
                <div className="group-body card">
                  <CompanyContacts companyRef={cref} persons={persons} hasGeneral={hasContactData} />
                </div>
                {(hasContactData || persons.some((p) => p.hasContact)) && <p className="group-foot">Każde odsłonięcie kontaktu trafia do dziennika.</p>}
              </section>
            )}

            {showLongTerm && (
              <section className="group group-accent">
                <h2 className="group-title">Współpraca długoterminowa</h2>
                <div className="group-body card">
                  <Row label="Opiekun">{company.caretaker}</Row>
                  <Row label="Uczą się">{company.learners.join(", ")}</Row>
                  <Row label="Jak chcą być przedstawiani" stack>
                    {company.brandGuidelines && <span className="prose-block">{company.brandGuidelines}</span>}
                  </Row>
                </div>
              </section>
            )}

            {company.notes && (
              <section className="group">
                <h2 className="group-title">Notatki</h2>
                <div className="group-body card">
                  <div className="row row-stack">
                    <span className="row-value prose-block">{company.notes}</span>
                  </div>
                </div>
              </section>
            )}
          </aside>
        )}

        {showHistory && (
          <section className="group" aria-labelledby="history-title">
            <h2 id="history-title" className="group-title">
              Historia kontaktu · {history.length}
            </h2>
            {user.role === "admin" && <OrphanWarning snapshot={s} contactIds={history.map((h) => h.id).filter(Boolean)} />}
            {history.length === 0 ? (
              <div className="empty card">
                <strong>Nie ma jeszcze kontaktów z tą firmą</strong>
                {canEdit && <span>Dodaj pierwszy wpis przyciskiem „Dodaj kontakt”.</span>}
              </div>
            ) : (
              <div className="group-body card">
                {history.map((contact, i) => (
                  <HistoryItem
                    key={contact.ref + i}
                    contact={contact}
                    open={i === 0}
                    usedContactSlot={contact.hasUsedContact ? <RevealButton contactRef={contact.ref} align="start" /> : undefined}
                    actions={
                      canEdit ? (
                        <Link className="btn btn-gray btn-sm" href={`/kontakt/${encodeURIComponent(contact.ref)}/edycja`}>
                          <Pencil aria-hidden="true" />
                          Edytuj wpis
                        </Link>
                      ) : undefined
                    }
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export default function CompanyPage({ params }: PageProps<"/firma/[ref]">) {
  return (
    <Suspense fallback={<CompanySkeleton />}>
      <CompanyCard params={params} />
    </Suspense>
  );
}
