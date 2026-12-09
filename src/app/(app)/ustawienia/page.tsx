import { Suspense } from "react";
import { PushSettings } from "@/components/PushSettings";
import { CardSkeleton } from "@/components/Skeletons";
import { requireUser } from "@/lib/auth/session";
import { env } from "@/lib/env";
import { isDemo } from "@/lib/demo";

const ROLE_TEXT = {
  przegladajacy: "Przeglądasz bazę. Dane kontaktowe odsłaniasz przyciskiem „Pokaż kontakt” (z dziennym limitem).",
  edytor: "Jesteś edytorem: możesz dodawać i edytować firmy, kontakty i projekty.",
  admin: "Jesteś adminem: edytujesz dane, a role i ustawienia zmieniasz w arkuszu (zakładki Dostęp i _Ustawienia).",
} as const;

async function Settings() {
  const user = await requireUser();
  const vapid = isDemo() ? "" : env.VAPID_PUBLIC_KEY;
  return (
    <div className="form">
      <div>
        <h2 className="form-section">Konto</h2>
        <p style={{ margin: "6px 0 0" }}>
          {user.name} · {user.email}
        </p>
        <p className="field-hint">{ROLE_TEXT[user.role]}</p>
      </div>
      <div>
        <h2 className="form-section" style={{ marginBottom: 10 }}>
          Powiadomienia na tym urządzeniu
        </h2>
        <PushSettings vapidPublicKey={vapid} />
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <>
      <p className="eyebrow">Twoje konto</p>
      <h1 className="page-title">Ustawienia</h1>
      <Suspense fallback={<CardSkeleton />}>
        <Settings />
      </Suspense>
    </>
  );
}
