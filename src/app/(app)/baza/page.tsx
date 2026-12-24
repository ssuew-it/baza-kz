import Link from "next/link";
import { FolderKanban, Inbox, Plus, Send } from "lucide-react";
import { Suspense } from "react";
import { OrphanWarning } from "@/components/OrphanWarning";
import { TilesSkeleton } from "@/components/Skeletons";
import { SearchableTiles } from "@/components/TileGrid";
import { roleAtLeast } from "@/lib/auth/domain";
import { requireUser } from "@/lib/auth/session";
import { pendingProposals } from "@/lib/domain/proposals";
import { toTiles } from "@/lib/domain/tiles";
import { readProposals } from "@/lib/proposals";
import { getSnapshot } from "@/lib/sheets/snapshot";

async function Base() {
  const user = await requireUser();
  const s = await getSnapshot();
  const canEdit = roleAtLeast(user.role, "edytor");
  // Editors see how many proposals wait; a missing _Zgloszenia tab must not break the base.
  const waiting = canEdit ? pendingProposals(await readProposals().catch(() => [])).length : 0;
  return (
    <>
      <div className="actions" style={{ marginBottom: 18 }}>
        {canEdit && (
          <Link href="/firma/nowa" className="btn btn-filled btn-sm">
            <Plus aria-hidden="true" />
            Dodaj firmę
          </Link>
        )}
        {canEdit && (
          <Link href="/zgloszenia" className="btn btn-tinted btn-sm">
            <Inbox aria-hidden="true" />
            Zgłoszenia{waiting > 0 && <span className="count-chip">{waiting}</span>}
          </Link>
        )}
        <Link href="/zgloszenia/nowe" className="btn btn-glass btn-sm">
          <Send aria-hidden="true" />
          Zgłoś kontakt
        </Link>
        <Link href="/projekty" className="btn btn-glass btn-sm">
          <FolderKanban aria-hidden="true" />
          Projekty
        </Link>
      </div>
      {user.role === "admin" && <OrphanWarning snapshot={s} />}
      <SearchableTiles tiles={toTiles(s, "base")} />
      <p className="page-foot footnote">
        Baza jest stale rozszerzana. Znasz firmę, której tu brakuje?{" "}
        <Link className="link" href="/zgloszenia/nowe">
          Zgłoś kontakt
        </Link>
        .
      </p>
    </>
  );
}

export default function BazaPage() {
  return (
    <div className="enter">
      <header className="page-head">
        <p className="eyebrow">Wszystkie firmy</p>
        <h1 className="large-title">Baza kontaktów</h1>
      </header>
      <Suspense fallback={<TilesSkeleton toolbar />}>
        <Base />
      </Suspense>
    </div>
  );
}
