"use client";

import { useState, useTransition } from "react";
import { revealContact, type RevealResult } from "@/app/actions/reveal";

type Props = { companyRef: string } | { contactRef: string };

const telHref = (phone: string) => "tel:" + phone.replace(/[^\d+]/g, "");

export function RevealButton(props: Props) {
  const [result, setResult] = useState<RevealResult | null>(null);
  const [pending, startTransition] = useTransition();

  if (result?.ok) {
    const lines = [
      result.phone && (
        <a key="p" href={telHref(result.phone)}>
          {result.phone}
        </a>
      ),
      result.email && (
        <a key="e" href={`mailto:${result.email}`}>
          {result.email}
        </a>
      ),
      result.otherContacts && <span key="o">{result.otherContacts}</span>,
      result.usedContact && <span key="u">{result.usedContact}</span>,
    ].filter(Boolean);
    return (
      <span className="sensitive" style={{ display: "grid", gap: 2 }}>
        {lines.length > 0 ? lines : <span>Brak danych w bazie.</span>}
      </span>
    );
  }

  return (
    <span style={{ display: "grid", gap: 6, justifyItems: "start" }}>
      <button
        type="button"
        className="btn btn-small btn-stamp"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            try {
              setResult(await revealContact(props));
            } catch {
              setResult({ ok: false, error: "brak" });
            }
          })
        }
      >
        {pending ? "Odsłaniam…" : "Pokaż kontakt"}
      </button>
      {result && !result.ok && (
        <span role="alert" style={{ fontSize: 13, color: "var(--danger)" }}>
          {result.error === "limit"
            ? `Osiągnięto dzienny limit odsłonięć (${result.limit}). Spróbuj jutro.`
            : "Nie udało się pobrać kontaktu. Odczekaj chwilę i spróbuj ponownie."}
        </span>
      )}
    </span>
  );
}
