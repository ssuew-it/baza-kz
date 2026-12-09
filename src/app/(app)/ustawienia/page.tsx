import Link from "next/link";
import { ChevronRight, LogOut, ScrollText } from "lucide-react";
import { Suspense } from "react";
import { signOut } from "@/auth";
import { PushSettings } from "@/components/PushSettings";
import { CardSkeleton } from "@/components/Skeletons";
import { requireUser } from "@/lib/auth/session";
import { env } from "@/lib/env";
import { isDemo } from "@/lib/demo";

const ROLE = {
  przegladajacy: { name: "Przeglądający", text: "Możesz przeglądać całą bazę i zgłaszać nowe firmy. Mail i telefon zobaczysz po kliknięciu „Pokaż kontakt”, ale liczba odsłonięć na dzień jest ograniczona." },
  edytor: { name: "Edytor", text: "Dodajesz i edytujesz firmy, kontakty i projekty oraz rozpatrujesz zgłoszenia od działaczy." },
  admin: { name: "Admin", text: "Masz uprawnienia edytora i wgląd w dziennik. Role i ustawienia zmieniasz w arkuszu, w zakładkach Dostęp i _Ustawienia." },
} as const;

async function Settings() {
  const user = await requireUser();
  const vapid = isDemo() ? "" : env.VAPID_PUBLIC_KEY;
  const role = ROLE[user.role];
  return (
    <div style={{ display: "grid", gap: 28, maxWidth: 640 }}>
      <section className="group">
        <h2 className="group-title">Konto</h2>
        <div className="group-body card">
          <div className="row">
            <span className="row-label">Imię i nazwisko</span>
            <span className="row-value">{user.name}</span>
          </div>
          <div className="row">
            <span className="row-label">Mail</span>
            <span className="row-value">{user.email}</span>
          </div>
          <div className="row">
            <span className="row-label">Rola</span>
            <span className="row-value">{role.name}</span>
          </div>
        </div>
        <p className="group-foot">{role.text}</p>
      </section>

      {user.role === "admin" && (
        <section className="group">
          <h2 className="group-title">Administracja</h2>
          <div className="group-body card">
            <Link href="/dziennik" className="row link-row">
              <ScrollText size={20} style={{ color: "var(--accent)" }} aria-hidden="true" />
              <span className="row-label" style={{ flex: 1, color: "var(--label)" }}>
                Dziennik odsłonięć i zmian
              </span>
              <ChevronRight size={18} style={{ color: "var(--label-3)" }} aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      <section className="group">
        <h2 className="group-title">Powiadomienia na tym urządzeniu</h2>
        <div className="group-body card">
          <PushSettings vapidPublicKey={vapid} role={user.role} />
        </div>
      </section>

      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/login" });
        }}
      >
        <button type="submit" className="btn btn-danger btn-block">
          <LogOut aria-hidden="true" />
          Wyloguj się
        </button>
      </form>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <div className="enter">
      <header className="page-head">
        <p className="eyebrow">Twoje konto</p>
        <h1 className="large-title">Ustawienia</h1>
      </header>
      <Suspense fallback={<CardSkeleton />}>
        <Settings />
      </Suspense>
    </div>
  );
}
