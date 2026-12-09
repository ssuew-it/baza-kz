import Link from "next/link";
import type { ReactNode } from "react";
import type { PublicContact } from "@/lib/domain/public";
import { StatusBadge, statusColor } from "./Status";

export const formatDate = (iso: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  return new Intl.DateTimeFormat("pl-PL", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
};

function Fact({ label, children }: { label: string; children: ReactNode }) {
  if (children === "" || children == null) return null;
  return (
    <div className="kv">
      <dt>{label}</dt>
      <dd className="prose-block">{children}</dd>
    </div>
  );
}

export function HistoryItem({
  contact,
  open,
  usedContactSlot,
  actions,
}: {
  contact: PublicContact;
  open?: boolean;
  usedContactSlot?: ReactNode;
  actions?: ReactNode;
}) {
  const facts = [contact.interests, contact.cooperationType, contact.value, contact.benefits, contact.contactedBy, contact.concerns, contact.afterNotes];
  const empty = facts.every((f) => !f) && !usedContactSlot;
  return (
    <details className="disclosure" open={open} style={{ ["--status" as string]: statusColor(contact.status) }}>
      <summary>
        <span className="status-rail" aria-hidden="true" />
        {contact.project ? (
          <Link className="project-tag" href={`/projekt/${encodeURIComponent(contact.project)}`} title={`Wszystkie firmy z projektu ${contact.project}`}>
            {contact.project}
          </Link>
        ) : (
          <span className="project-tag">bez projektu</span>
        )}
        {contact.date && <span className="disclosure-date">{formatDate(contact.date)}</span>}
        <StatusBadge status={contact.status} raw={contact.statusRaw} />
      </summary>
      <div className="disclosure-body">
        {empty ? (
          <p className="footnote" style={{ margin: 0 }}>
            Brak szczegółów tego kontaktu.
          </p>
        ) : (
          <dl className="kv-grid">
            <Fact label="Co ich interesuje">{contact.interests}</Fact>
            <Fact label="Rodzaj współpracy">{contact.cooperationType}</Fact>
            <Fact label="Wartość współpracy">{contact.value}</Fact>
            <Fact label="Świadczenia">{contact.benefits}</Fact>
            <Fact label="Kto kontaktował">{contact.contactedBy}</Fact>
            {usedContactSlot && <Fact label="Kontakt użyty">{usedContactSlot}</Fact>}
            <Fact label="Wątpliwości">{contact.concerns}</Fact>
            <Fact label="Informacja po współpracy">{contact.afterNotes}</Fact>
          </dl>
        )}
        {actions && <div className="actions">{actions}</div>}
      </div>
    </details>
  );
}
