"use client";

import { Eye } from "lucide-react";
import { useState, useTransition } from "react";
import { revealContact, type RevealResult } from "@/app/actions/reveal";

type Props = ({ companyRef: string } | { contactRef: string }) & { align?: "end" | "start" };

const telHref = (phone: string) => "tel:" + phone.replace(/[^\d+]/g, "");

export function RevealButton({ align = "end", ...target }: Props) {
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
      result.otherContacts && (
        <span key="o" className="prose-block">
          {result.otherContacts}
        </span>
      ),
      result.usedContact && (
        <span key="u" className="prose-block">
          {result.usedContact}
        </span>
      ),
    ].filter(Boolean);
    return (
      <span className="sensitive reveal-values" style={{ justifyItems: align }}>
        {lines.length > 0 ? lines : <span>Brak danych w bazie.</span>}
        <span className="reveal-stamp">{result.stamp}</span>
      </span>
    );
  }

  return (
    <span style={{ display: "grid", gap: 6, justifyItems: align }}>
      <button
        type="button"
        className="btn btn-tinted btn-sm"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            try {
              setResult(await revealContact(target));
            } catch {
              setResult({ ok: false, error: "brak" });
            }
          })
        }
      >
        <Eye aria-hidden="true" />
        {pending ? "Odsłaniam…" : "Pokaż kontakt"}
      </button>
      {result && !result.ok && (
        <span role="alert" className="field-error" style={{ textAlign: align === "end" ? "right" : "left" }}>
          {result.error === "limit"
            ? `Wykorzystano dzienny limit odsłonięć (${result.limit}). Spróbuj jutro.`
            : "Nie udało się pobrać kontaktu. Spróbuj ponownie za chwilę."}
        </span>
      )}
    </span>
  );
}
