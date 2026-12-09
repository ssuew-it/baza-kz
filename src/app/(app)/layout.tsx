import Link from "next/link";
import { Suspense } from "react";
import { ActiveBottomNav, ActiveTopNav } from "@/components/ActiveNav";
import { BottomNav, TopNav } from "@/components/Nav";
import { UserBadge } from "@/components/UserBadge";
import { Watermark } from "@/components/Watermark";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="shell">
      <header className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="wordmark">
            Baza <span>KZ</span>
          </Link>
          <Suspense fallback={<TopNav pathname="" />}>
            <ActiveTopNav />
          </Suspense>
          <Suspense fallback={null}>
            <UserBadge />
          </Suspense>
        </div>
      </header>
      <main className="content">
        {children}
        <p className="footer-note">Dostęp do bazy jest logowany. Dane służą do pracy w Samorządzie — nie kopiuj ich poza bazę.</p>
      </main>
      <Suspense fallback={<BottomNav pathname="" />}>
        <ActiveBottomNav />
      </Suspense>
      <Suspense fallback={null}>
        <Watermark />
      </Suspense>
    </div>
  );
}
