import Link from "next/link";
import { Building2, ChevronRight, Handshake } from "lucide-react";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth/session";
import { baseCompanies, longTermCompanies } from "@/lib/domain/queries";
import { getSnapshot } from "@/lib/sheets/snapshot";

const greeting = () => {
  const hour = Number(new Intl.DateTimeFormat("pl-PL", { hour: "numeric", hour12: false, timeZone: "Europe/Warsaw" }).format(new Date()));
  return hour < 5 || hour >= 18 ? "Dobry wieczór" : "Dzień dobry";
};

async function Greeting() {
  const user = await requireUser();
  return (
    <>
      {greeting()}, {user.name.split(" ")[0]}
    </>
  );
}

async function Count({ kind }: { kind: "long" | "all" }) {
  await requireUser(); // keeps this dynamic: never prerender sheet data into the static shell
  const s = await getSnapshot();
  return <>{kind === "long" ? longTermCompanies(s).length : baseCompanies(s).length}</>;
}

export default function StartPage() {
  return (
    <div className="enter">
      <header className="page-head">
        <p className="eyebrow">
          <Suspense fallback="Dzień dobry">
            <Greeting />
          </Suspense>
        </p>
        <h1 className="large-title">Co chcesz sprawdzić?</h1>
      </header>

      <div className="feature-grid">
        <Link href="/dlugoterminowe" className="feature card feature-accent" data-tilt="">
          <div className="feature-top">
            <span className="app-icon">
              <Handshake aria-hidden="true" />
            </span>
            <ChevronRight className="feature-chevron" aria-hidden="true" />
          </div>
          <div>
            <h2 className="title-2">Współprace długoterminowe</h2>
            <p className="subhead">Stali partnerzy Samorządu razem z opiekunami, mediapackami i historią współpracy.</p>
          </div>
          <div className="feature-count">
            <strong>
              <Suspense fallback={<span className="bones"><span className="bone count-bone" /></span>}>
                <Count kind="long" />
              </Suspense>
            </strong>
            <span className="feature-count-label">partnerów</span>
          </div>
        </Link>

        <Link href="/baza" className="feature card" data-tilt="">
          <div className="feature-top">
            <span className="app-icon">
              <Building2 aria-hidden="true" />
            </span>
            <ChevronRight className="feature-chevron" aria-hidden="true" />
          </div>
          <div>
            <h2 className="title-2">Baza kontaktów</h2>
            <p className="subhead">Firmy, z którymi Samorząd już rozmawiał, i to, czym się to skończyło.</p>
          </div>
          <div className="feature-count">
            <strong>
              <Suspense fallback={<span className="bones"><span className="bone count-bone" /></span>}>
                <Count kind="all" />
              </Suspense>
            </strong>
            <span className="feature-count-label">firm w bazie</span>
          </div>
        </Link>
      </div>
    </div>
  );
}
