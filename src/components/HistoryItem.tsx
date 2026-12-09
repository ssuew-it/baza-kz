import type { ReactNode } from "react";
import type { PublicContact } from "@/lib/domain/public";
import { StatusBadge, statusColor } from "./Status";

const formatDate = (iso: string) => {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso;
  return new Intl.DateTimeFormat("pl-PL", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
};

function Fact({ label, children }: { label: string; children: ReactNode }) {
  if (children === "" || children == null) return null;
  return (
    <div>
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
  return (
    <details className="history-item" open={open} style={{ ["--status-color" as string]: statusColor(contact.status) }}>
      <summary>
        {contact.project ? <span className="stamp">{contact.project}</span> : <span className="stamp">bez projektu</span>}
        {contact.date && <span className="history-date">{formatDate(contact.date)}</span>}
        <StatusBadge status={contact.status} raw={contact.statusRaw} />
      </summary>
      <div className="history-body">
        <dl className="facts">
          <Fact label="Co ich interesuje">{contact.interests}</Fact>
          <Fact label="Rodzaj współpracy">{contact.cooperationType}</Fact>
          <Fact label="Wartość współpracy">{contact.value}</Fact>
          <Fact label="Świadczenia">{contact.benefits}</Fact>
          <Fact label="Kto kontaktował">{contact.contactedBy}</Fact>
          {usedContactSlot && <Fact label="Kontakt użyty">{usedContactSlot}</Fact>}
          <Fact label="Wątpliwości">{contact.concerns}</Fact>
          <Fact label="Informacja po współpracy">{contact.afterNotes}</Fact>
        </dl>
        {actions && <div className="actions" style={{ marginTop: 14 }}>{actions}</div>}
      </div>
    </details>
  );
}
