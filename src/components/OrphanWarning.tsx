import { orphans } from "@/lib/domain/queries";
import type { Snapshot } from "@/lib/sheets/schema";

/** Admin-only: contacts in the sheet that point at a company or project that does not exist. */
export function OrphanWarning({ snapshot, contactIds }: { snapshot: Snapshot; contactIds?: string[] }) {
  const list = orphans(snapshot).filter((o) => !contactIds || contactIds.includes(o.contactId));
  if (list.length === 0) return null;
  return (
    <div className="warning" role="status">
      <strong>Do poprawy w arkuszu ({list.length}):</strong> te kontakty wskazują nieistniejącą firmę lub projekt.
      <ul>
        {list.slice(0, 10).map((o, i) => (
          <li key={i}>
            {o.contactId || "(bez ID)"}: {o.reason === "firma" ? "firma" : "projekt"} „{o.value}”
          </li>
        ))}
      </ul>
      {list.length > 10 && <p style={{ margin: "6px 0 0" }}>…i {list.length - 10} więcej.</p>}
    </div>
  );
}
