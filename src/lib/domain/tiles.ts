import type { Snapshot, StatusValue } from "@/lib/sheets/schema";
import { normName } from "./ids";
import { activeCompanies, companyProjects, companyRef, latestStatuses } from "./queries";

/** The only company data sent to the browser for lists — no contact details. */
export type CompanyTile = {
  ref: string;
  name: string;
  industry: string;
  logoUrl: string | null;
  longTerm: boolean;
  caretaker: string;
  learners: string[];
  statuses: (StatusValue | null)[];
  projects: string[];
};

export function toTiles(s: Snapshot): CompanyTile[] {
  return activeCompanies(s).map((c) => {
    const ref = companyRef(c);
    return {
      ref,
      name: c.name,
      industry: c.industry,
      logoUrl: c.logo ? `/api/logo/${encodeURIComponent(ref)}` : null,
      longTerm: c.longTerm,
      caretaker: c.caretaker,
      learners: c.learners,
      statuses: latestStatuses(s, c, 5),
      projects: companyProjects(s, c),
    };
  });
}

export function filterTiles(tiles: CompanyTile[], q: string): CompanyTile[] {
  const query = normName(q);
  if (!query) return tiles;
  return tiles.filter(
    (t) =>
      normName(t.name).includes(query) ||
      normName(t.industry).includes(query) ||
      t.projects.some((p) => normName(p).includes(query)),
  );
}
