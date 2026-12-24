import Link from "next/link";
import { Suspense } from "react";
import { ActiveTabBar, ActiveTopNav } from "@/components/ActiveNav";
import { TabBar, TopNav } from "@/components/Nav";
import { Freshness } from "@/components/Freshness";
import { TiltLayer } from "@/components/TiltLayer";
import { UserBadge } from "@/components/UserBadge";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="shell">
      <header className="navbar">
        <Link href="/" className="brand" aria-label="Baza KZ, strona startowa">
          <span className="brand-mark" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/baza-kz-white.svg" alt="" />
          </span>
          Baza KZ
        </Link>
        <Suspense fallback={<TopNav pathname="" />}>
          <ActiveTopNav />
        </Suspense>
        <Suspense fallback={null}>
          <UserBadge />
        </Suspense>
      </header>
      <main className="page">
        {children}
        <p className="page-foot footnote">
          Odsłonięcia kontaktów trafiają do dziennika. Danych używaj tylko do pracy w Samorządzie i nie kopiuj ich poza bazę.
        </p>
      </main>
      <TiltLayer />
      <Suspense fallback={null}>
        <Freshness />
      </Suspense>
      <Suspense fallback={<TabBar pathname="" />}>
        <ActiveTabBar />
      </Suspense>
    </div>
  );
}
