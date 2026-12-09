import Link from "next/link";
import { Suspense } from "react";
import { ActiveTabBar, ActiveTopNav } from "@/components/ActiveNav";
import { TabBar, TopNav } from "@/components/Nav";
import { UserBadge } from "@/components/UserBadge";
import { Watermark } from "@/components/Watermark";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="shell">
      <header className="navbar">
        <Link href="/" className="brand" aria-label="Baza KZ — start">
          <span className="brand-mark" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/sygnet-white.svg" alt="" />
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
          Dostęp do bazy jest logowany. Dane służą do pracy w Samorządzie — nie kopiuj ich poza bazę.
        </p>
      </main>
      <Suspense fallback={<TabBar pathname="" />}>
        <ActiveTabBar />
      </Suspense>
      <Suspense fallback={null}>
        <Watermark />
      </Suspense>
    </div>
  );
}
