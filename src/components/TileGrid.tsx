"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { filterTiles, type CompanyTile } from "@/lib/domain/tiles";
import { CompanyLogo } from "./CompanyLogo";
import { StatusTrail } from "./Status";

export function Tile({ tile, showPeople }: { tile: CompanyTile; showPeople?: boolean }) {
  return (
    <Link href={`/firma/${encodeURIComponent(tile.ref)}`} className="tile">
      <CompanyLogo name={tile.name} src={tile.logoUrl} />
      <span className="tile-name">{tile.name}</span>
      {tile.industry && <span className="tile-meta">{tile.industry}</span>}
      {showPeople && (tile.caretaker || tile.learners.length > 0) && (
        <span className="tile-people">
          {tile.caretaker && (
            <>
              Opiekun: <strong>{tile.caretaker}</strong>
              <br />
            </>
          )}
          {tile.learners.length > 0 && (
            <>
              Uczą się: <strong>{tile.learners.join(", ")}</strong>
            </>
          )}
        </span>
      )}
      <StatusTrail statuses={tile.statuses} />
    </Link>
  );
}

const plural = (n: number) =>
  n === 1 ? "firma" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "firmy" : "firm";

export function SearchableTiles({ tiles }: { tiles: CompanyTile[] }) {
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);
  const visible = filterTiles(tiles, deferred);

  return (
    <>
      <div className="search">
        <label htmlFor="search" className="sr-only">
          Szukaj firmy
        </label>
        <input
          id="search"
          type="search"
          autoComplete="off"
          placeholder="Firma, branża albo projekt, np. JWK26"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <p className="result-count" aria-live="polite">
        {visible.length} {plural(visible.length)}
      </p>
      {visible.length > 0 ? (
        <div className="tiles">
          {visible.map((tile) => (
            <Tile key={tile.ref} tile={tile} />
          ))}
        </div>
      ) : (
        <div className="empty">
          Nic nie pasuje do „{deferred}”. Sprawdź pisownię albo wpisz akronim projektu.
        </div>
      )}
    </>
  );
}
