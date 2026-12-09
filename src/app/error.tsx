"use client";

import Link from "next/link";
import { CloudAlert } from "lucide-react";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="login">
      <div className="login-card card">
        <CloudAlert size={40} strokeWidth={1.6} style={{ color: "var(--label-3)" }} aria-hidden="true" />
        <h1 className="login-title" style={{ fontSize: "1.625rem" }}>
          Nie udało się wczytać danych
        </h1>
        <p className="subhead">Arkusz Google chwilowo nie odpowiada. Odczekaj chwilę i spróbuj ponownie.</p>
        <button type="button" className="btn btn-filled btn-block" onClick={() => reset()}>
          Spróbuj ponownie
        </button>
        <Link href="/" className="btn btn-gray btn-block">
          Strona główna
        </Link>
      </div>
    </main>
  );
}
