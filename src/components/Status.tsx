import { STATUSES, UNKNOWN_STATUS, type StatusValue } from "@/lib/sheets/schema";

export function statusColor(status: StatusValue | null): string {
  return STATUSES.find((s) => s.value === status)?.color ?? UNKNOWN_STATUS.color;
}

export function StatusBadge({ status, raw }: { status: StatusValue | null; raw?: string }) {
  const label = status ?? (raw ? `${raw} (spoza listy)` : "Brak statusu");
  return (
    <span className="badge" style={{ ["--status" as string]: statusColor(status) }}>
      {label}
    </span>
  );
}

/** Recent contact outcomes, newest first (larger dot). */
export function StatusDots({ statuses }: { statuses: (StatusValue | null)[] }) {
  if (statuses.length === 0) return <span className="caption">Brak kontaktów</span>;
  return (
    <span className="dots" role="img" aria-label={`Ostatnie statusy: ${statuses.map((s) => s ?? "brak").join(", ")}`}>
      {statuses.map((s, i) => (
        <span key={i} style={{ background: statusColor(s) }} />
      ))}
    </span>
  );
}
