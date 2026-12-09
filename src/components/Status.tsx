import { STATUSES, UNKNOWN_STATUS, type StatusValue } from "@/lib/sheets/schema";

export function statusColor(status: StatusValue | null): string {
  return STATUSES.find((s) => s.value === status)?.color ?? UNKNOWN_STATUS.color;
}

export function StatusBadge({ status, raw }: { status: StatusValue | null; raw?: string }) {
  const label = status ?? (raw ? `${raw} (spoza listy)` : "Brak statusu");
  return (
    <span className="status">
      <span className="status-dot" style={{ background: statusColor(status) }} aria-hidden="true" />
      {label}
    </span>
  );
}

/** Newest-first ticks along the bottom edge of a business-card tile. */
export function StatusTrail({ statuses }: { statuses: (StatusValue | null)[] }) {
  if (statuses.length === 0) return <div className="trail trail-empty" aria-hidden="true" />;
  return (
    <div className="trail" aria-hidden="true">
      {statuses.map((s, i) => (
        <span key={i} style={{ background: statusColor(s) }} />
      ))}
    </div>
  );
}
