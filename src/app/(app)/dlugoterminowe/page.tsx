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
      <div className="empty">
        Nie ma jeszcze współprac długoterminowych. Zaznacz „Długoterminowa” przy firmie w arkuszu lub w edycji firmy.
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
    <>
      <p className="eyebrow">Stali partnerzy</p>
      <h1 className="page-title">Współprace długoterminowe</h1>
      <Suspense fallback={<TilesSkeleton />}>
        <LongTerm />
      </Suspense>
    </>
  );
}
