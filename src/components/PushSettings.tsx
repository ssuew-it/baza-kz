"use client";

import { useEffect, useState } from "react";
import { getPushKinds, savePushSubscription } from "@/app/actions/push";
import { pushKindsFor } from "@/lib/push/kinds";
import type { Role } from "@/lib/sheets/schema";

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

export function PushSettings({ vapidPublicKey, role }: { vapidPublicKey: string; role: Role }) {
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

  const note = (text: string, error?: boolean) => (
    <div className="row row-stack">
      <span className="row-value footnote" style={error ? { color: "var(--danger)" } : undefined}>
        {text}
      </span>
    </div>
  );

  if (support === "checking") return note("Sprawdzam, czy to urządzenie obsługuje powiadomienia…");
  if (support === "ios-browser") {
    return note(
      "Na iPhonie powiadomienia działają po dodaniu Bazy KZ do ekranu początkowego: w Safari stuknij Udostępnij → „Do ekranu początkowego”, otwórz aplikację z ikony i wróć tutaj.",
    );
  }
  if (support === "unsupported") return note("Ta przeglądarka nie obsługuje powiadomień push.");
  if (support === "denied") {
    return note("Powiadomienia są zablokowane w ustawieniach przeglądarki dla tej strony. Odblokuj je tam i odśwież stronę.", true);
  }

  return (
    <>
      {pushKindsFor(role).map((p) => (
        <label key={p.kind} className="switch-row">
          <span>{p.label}</span>
          <input
            type="checkbox"
            role="switch"
            className="switch"
            checked={enabled.includes(p.kind)}
            disabled={busy}
            onChange={(e) => toggle(p.kind, e.target.checked)}
          />
        </label>
      ))}
      {message && (
        <div className="row row-stack" role="status">
          <span className="row-value footnote">{message}</span>
        </div>
      )}
    </>
  );
}
