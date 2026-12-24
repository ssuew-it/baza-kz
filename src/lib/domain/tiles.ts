import type { Snapshot, StatusValue } from "@/lib/sheets/schema";
import { logoSrc } from "@/lib/drive";
import { normName } from "./ids";
import { indexed } from "./indexed";
import { activeCompanies, baseCompanies, companyProjects, companyRef, doNotCall, latestStatuses, longTermCompanies } from "./queries";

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
  doNotCall: boolean;
};

export function toTiles(s: Snapshot, scope: "all" | "base" | "longTerm" = "all"): CompanyTile[] {
  const companies = scope === "base" ? baseCompanies(s) : scope === "longTerm" ? longTermCompanies(s) : activeCompanies(s);
  return companies.map((c) => {
    const ref = companyRef(c);
    return {
      ref,
      name: c.name,
      industry: c.industry,
      logoUrl: logoSrc(ref, c.logo),
      longTerm: c.longTerm,
      caretaker: c.caretaker,
      learners: c.learners,
      statuses: latestStatuses(s, c, 5),
      projects: companyProjects(s, c),
      doNotCall: doNotCall(s, c) !== null,
    };
  });
}

/** Normalized text of each tile, built once per list instead of on every keystroke. */
const searchText = indexed((tiles: readonly CompanyTile[]) => tiles.map((t) => [t.name, t.industry, ...t.projects].map(normName).join("\n")));

export function filterTiles(tiles: CompanyTile[], q: string): CompanyTile[] {
  const query = normName(q);
  if (!query) return tiles;
  const text = searchText(tiles);
  return tiles.filter((_, i) => text[i].includes(query));
}
