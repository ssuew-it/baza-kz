"use client";

import Link from "next/link";
import { PhoneOff, SearchX, Search } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { filterTiles, type CompanyTile } from "@/lib/domain/tiles";
import { CompanyLogo } from "./CompanyLogo";
import { StatusDots } from "./Status";

export function Tile({ tile, showPeople }: { tile: CompanyTile; showPeople?: boolean }) {
  return (
    <Link href={`/firma/${encodeURIComponent(tile.ref)}`} className="tile card" data-tilt="">
      <div className="tile-top">
        <CompanyLogo name={tile.name} src={tile.logoUrl} />
        {tile.doNotCall && (
          <span className="dnc-chip" title="Prosili, żeby nie dzwonić">
            <PhoneOff aria-hidden="true" />
            <span className="sr-only">Nie dzwonić</span>
          </span>
        )}
      </div>
      <div>
        <div className="tile-name">{tile.name}</div>
        {tile.industry && <div className="tile-meta">{tile.industry}</div>}
      </div>
      {showPeople && (tile.caretaker || tile.learners.length > 0) && (
        <div className="tile-people">
          {tile.caretaker && (
            <div>
              Opiekun: <b>{tile.caretaker}</b>
            </div>
          )}
          {tile.learners.length > 0 && (
            <div>
              Uczą się: <b>{tile.learners.join(", ")}</b>
            </div>
          )}
        </div>
      )}
      <div className="tile-foot">
        <StatusDots statuses={tile.statuses} />
        {tile.projects.length > 0 && (
          <span className="count-chip" title={tile.projects.join(", ")}>
            {tile.projects.length} {tile.projects.length === 1 ? "projekt" : tile.projects.length < 5 ? "projekty" : "projektów"}
          </span>
        )}
      </div>
    </Link>
  );
}

/** Tiles rendered at first; the search always covers all of them. */
const PAGE = 60;

const plural = (n: number) =>
  n === 1 ? "firma" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "firmy" : "firm";

export function SearchableTiles({ tiles }: { tiles: CompanyTile[] }) {
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);
  const visible = filterTiles(tiles, deferred);
  const [limit, setLimit] = useState(PAGE);

  return (
    <>
      <div className="searchbar">
        <label className="searchfield">
          <span className="sr-only">Szukaj firmy</span>
          <Search aria-hidden="true" />
          <input
            type="search"
            autoComplete="off"
            enterKeyHint="search"
            placeholder="Szukaj firmy, branży lub projektu (np. JWK26)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <p className="footnote" aria-live="polite" style={{ margin: "0 0 12px 4px" }}>
        {visible.length} {plural(visible.length)}
      </p>
      {visible.length > 0 ? (
        <>
          <div className="tiles">
            {visible.slice(0, limit).map((tile) => (
              <Tile key={tile.ref} tile={tile} />
            ))}
          </div>
          {visible.length > limit && (
            <div className="actions" style={{ justifyContent: "center", marginTop: 24 }}>
              <button type="button" className="btn btn-gray" onClick={() => setLimit((n) => n + PAGE)}>
                Pokaż kolejne ({visible.length - limit})
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="empty card">
          <SearchX aria-hidden="true" />
          <strong>Brak wyników dla „{deferred}”</strong>
          <span>Sprawdź pisownię albo wpisz akronim projektu.</span>
        </div>
      )}
    </>
  );
}
