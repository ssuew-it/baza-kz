import { TriangleAlert } from "lucide-react";
import { duplicateIds, orphans } from "@/lib/domain/queries";
import type { Snapshot } from "@/lib/sheets/schema";

/** Admin-only: data problems in the sheet that the app cannot fix by itself. */
export function OrphanWarning({ snapshot, contactIds }: { snapshot: Snapshot; contactIds?: string[] }) {
  const list = orphans(snapshot).filter((o) => !contactIds || contactIds.includes(o.contactId));
  const dups = contactIds ? [] : duplicateIds(snapshot);
  if (list.length === 0 && dups.length === 0) return null;
  return (
    <div className="banner" role="status">
      <TriangleAlert aria-hidden="true" />
      <div>
        <strong>Do poprawy w arkuszu</strong>
        <ul>
          {list.slice(0, 8).map((o, i) => (
            <li key={`o${i}`}>
              Kontakt {o.contactId || "(bez ID)"} wskazuje nieistniejąc{o.reason === "firma" ? "ą firmę" : "y projekt"} „{o.value}”.
            </li>
          ))}
          {dups.slice(0, 8).map((d) => (
            <li key={`${d.tab}${d.id}`}>
              ID {d.id} powtarza się w zakładce {d.tab} (wiersze {d.rows.join(", ")}). Nadaj kopii nowe ID albo wyczyść pole.
            </li>
          ))}
        </ul>
        {list.length > 8 && <p className="footnote" style={{ margin: "6px 0 0" }}>…i {list.length - 8} więcej kontaktów.</p>}
      </div>
    </div>
  );
}
