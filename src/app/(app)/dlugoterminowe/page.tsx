import { Handshake } from "lucide-react";
import { Suspense } from "react";
import { TilesSkeleton } from "@/components/Skeletons";
import { Tile } from "@/components/TileGrid";
import { requireUser } from "@/lib/auth/session";
import { toTiles } from "@/lib/domain/tiles";
import { getSnapshot } from "@/lib/sheets/snapshot";

async function LongTerm() {
  await requireUser();
  const tiles = toTiles(await getSnapshot()).filter((t) => t.longTerm);
  if (tiles.length === 0) {
    return (
      <div className="empty card">
        <Handshake aria-hidden="true" />
        <strong>Nie ma jeszcze stałych partnerów</strong>
        <span>Zaznacz „Długoterminowa” przy firmie w arkuszu albo w edycji firmy.</span>
      </div>
    );
  }
  return (
    <div className="tiles">
      {tiles.map((tile) => (
        <Tile key={tile.ref} tile={tile} showPeople />
      ))}
    </div>
  );
}

export default function LongTermPage() {
  return (
    <div className="enter">
      <header className="page-head">
        <p className="eyebrow">Stali partnerzy</p>
        <h1 className="large-title">Współprace długoterminowe</h1>
      </header>
      <Suspense fallback={<TilesSkeleton />}>
        <LongTerm />
      </Suspense>
    </div>
  );
}
