"use client";

import { useEffect, useState } from "react";
import { getPushKinds, savePushSubscription } from "@/app/actions/push";
import { PUSH_KINDS } from "@/lib/push/kinds";

type Support = "checking" | "ok" | "unsupported" | "ios-browser" | "denied";

function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

export function PushSettings({ vapidPublicKey }: { vapidPublicKey: string }) {
  const [support, setSupport] = useState<Support>("checking");
  const [enabled, setEnabled] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        setSupport(isIos() && !isStandalone() ? "ios-browser" : "unsupported");
        return;
      }
      if (Notification.permission === "denied") {
        setSupport("denied");
        return;
      }
      const reg = await navigator.serviceWorker.register("/sw.js");
      const sub = await reg.pushManager.getSubscription();
      if (sub) setEnabled(await getPushKinds(sub.endpoint));
      setSupport("ok");
    })().catch(() => setSupport("unsupported"));
  }, []);

  async function toggle(kind: string, on: boolean) {
    setBusy(true);
    setMessage(null);
    try {
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub && on) {
        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
          setSupport(permission === "denied" ? "denied" : "ok");
          return;
        }
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
        });
      }
      if (!sub) return;
      const next = on ? [...new Set([...enabled, kind])] : enabled.filter((k) => k !== kind);
      const result = await savePushSubscription(sub.toJSON(), next);
      if (!result.ok) {
        setMessage(result.message ?? "Nie udało się zapisać ustawień.");
        return;
      }
      if (next.length === 0) await sub.unsubscribe();
      setEnabled(next);
      setMessage(on ? "Powiadomienia włączone na tym urządzeniu." : "Powiadomienia wyłączone na tym urządzeniu.");
    } catch {
      setMessage("Nie udało się zmienić ustawień powiadomień. Spróbuj ponownie.");
    } finally {
      setBusy(false);
    }
  }

  if (support === "checking") return <p className="field-hint">Sprawdzam, czy to urządzenie obsługuje powiadomienia…</p>;
  if (support === "ios-browser") {
    return (
      <p className="form-message">
        Na iPhonie powiadomienia działają po dodaniu Bazy KZ do ekranu początkowego: w Safari stuknij Udostępnij → „Do ekranu
        początkowego”, a potem otwórz aplikację z ikony i wróć tutaj.
      </p>
    );
  }
  if (support === "unsupported") return <p className="form-message">Ta przeglądarka nie obsługuje powiadomień push.</p>;
  if (support === "denied") {
    return (
      <p className="form-message" data-error="">
        Powiadomienia są zablokowane w ustawieniach przeglądarki dla tej strony. Odblokuj je tam i odśwież stronę.
      </p>
    );
  }

  return (
    <div style={{ display: "grid", gap: 10 }}>
      {PUSH_KINDS.map((p) => (
        <label key={p.kind} className="check">
          <input
            type="checkbox"
            checked={enabled.includes(p.kind)}
            disabled={busy}
            onChange={(e) => toggle(p.kind, e.target.checked)}
          />
          {p.label}
        </label>
      ))}
      {message && (
        <p className="field-hint" role="status">
          {message}
        </p>
      )}
    </div>
  );
}
