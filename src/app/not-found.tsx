import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="login">
      <div className="login-card card">
        <SearchX size={40} strokeWidth={1.6} style={{ color: "var(--label-3)" }} aria-hidden="true" />
        <h1 className="login-title" style={{ fontSize: "1.625rem" }}>
          Nie ma tu takiej strony
        </h1>
        <p className="subhead">Ta firma lub wpis mógł zostać przeniesiony do archiwum albo usunięty z arkusza.</p>
        <Link href="/baza" className="btn btn-filled btn-block">
          Wróć do bazy
        </Link>
      </div>
    </main>
  );
}
