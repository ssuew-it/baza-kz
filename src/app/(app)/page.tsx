import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth/session";
import { activeCompanies, longTermCompanies } from "@/lib/domain/queries";
import { getSnapshot } from "@/lib/sheets/snapshot";

function Arrow() {
  return (
    <span className="drawer-arrow" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </span>
  );
}

async function Greeting() {
  const user = await requireUser();
  return <>Cześć, {user.name.split(" ")[0]}</>;
}

async function Counts({ kind }: { kind: "long" | "all" }) {
  await requireUser(); // keeps this dynamic: never prerender sheet data into the static shell
  const s = await getSnapshot();
  return <>{kind === "long" ? longTermCompanies(s).length : activeCompanies(s).length}</>;
}

export default function StartPage() {
  return (
    <>
      <p className="eyebrow">
        <Suspense fallback="Cześć">
          <Greeting />
        </Suspense>
      </p>
      <h1 className="page-title">Co chcesz sprawdzić?</h1>
      <div className="drawers">
        <Link href="/dlugoterminowe" className="drawer drawer-dark">
          <Arrow />
          <div className="drawer-count">
            <Suspense fallback="–">
              <Counts kind="long" />
            </Suspense>
          </div>
          <h2 className="drawer-title">Współprace długoterminowe</h2>
          <p>Partnerzy, z którymi współpracujemy stale: opiekunowie, mediapacki, wytyczne i historia.</p>
        </Link>
        <Link href="/baza" className="drawer">
          <Arrow />
          <div className="drawer-count">
            <Suspense fallback="–">
              <Counts kind="all" />
            </Suspense>
          </div>
          <h2 className="drawer-title">Baza KZ</h2>
          <p>Wszystkie firmy, z którymi Samorząd się kontaktował, i jak to się skończyło.</p>
        </Link>
      </div>
    </>
  );
}
