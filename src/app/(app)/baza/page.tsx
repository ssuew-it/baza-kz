import Link from "next/link";
import { FolderKanban, Plus } from "lucide-react";
import { Suspense } from "react";
import { OrphanWarning } from "@/components/OrphanWarning";
import { TilesSkeleton } from "@/components/Skeletons";
import { SearchableTiles } from "@/components/TileGrid";
import { roleAtLeast } from "@/lib/auth/domain";
import { requireUser } from "@/lib/auth/session";
import { toTiles } from "@/lib/domain/tiles";
import { getSnapshot } from "@/lib/sheets/snapshot";

async function Base() {
  const user = await requireUser();
  const s = await getSnapshot();
  const footerMail = s.settings.mail_stopka;
  return (
    <>
      {roleAtLeast(user.role, "edytor") && (
        <div className="actions" style={{ marginBottom: 18 }}>
          <Link href="/firma/nowa" className="btn btn-filled btn-sm">
            <Plus aria-hidden="true" />
            Dodaj firmę
          </Link>
          <Link href="/projekty" className="btn btn-glass btn-sm">
            <FolderKanban aria-hidden="true" />
            Projekty
          </Link>
        </div>
      )}
      {user.role === "admin" && <OrphanWarning snapshot={s} />}
      <SearchableTiles tiles={toTiles(s, "base")} />
      <p className="page-foot footnote">
        Baza jest stale rozszerzana.
        {footerMail && (
          <>
            {" "}
            Nie widzisz jakiegoś kontaktu? Napisz na{" "}
            <a className="link" href={`mailto:${footerMail}`}>
              {footerMail}
            </a>
            .
          </>
        )}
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
      <Suspense fallback={<TilesSkeleton />}>
        <Base />
      </Suspense>
    </div>
  );
}
