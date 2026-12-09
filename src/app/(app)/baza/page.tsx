import Link from "next/link";
import { Suspense } from "react";
import { roleAtLeast } from "@/lib/auth/domain";
import { TilesSkeleton } from "@/components/Skeletons";
import { SearchableTiles } from "@/components/TileGrid";
import { OrphanWarning } from "@/components/OrphanWarning";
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
        <div className="actions" style={{ marginBottom: 16 }}>
          <Link href="/firma/nowa" className="btn btn-primary btn-small">
            + Dodaj firmę
          </Link>
          <Link href="/projekty" className="btn btn-small">
            Projekty
          </Link>
        </div>
      )}
      {user.role === "admin" && <OrphanWarning snapshot={s} />}
      <SearchableTiles tiles={toTiles(s)} />
      <p className="footer-note">
        Baza jest stale rozszerzana.
        {footerMail && (
          <>
            {" "}
            Nie widzisz jakiegoś kontaktu? Napisz na <a href={`mailto:${footerMail}`}>{footerMail}</a>.
          </>
        )}
      </p>
    </>
  );
}

export default function BazaPage() {
  return (
    <>
      <p className="eyebrow">Wszystkie firmy</p>
      <h1 className="page-title">Baza kontaktów</h1>
      <Suspense fallback={<TilesSkeleton />}>
        <Base />
      </Suspense>
    </>
  );
}
