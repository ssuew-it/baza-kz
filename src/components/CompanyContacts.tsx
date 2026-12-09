"use client";

import { Eye, Mail, Phone } from "lucide-react";
import { useState, useTransition } from "react";
import { revealContact, type RevealResult } from "@/app/actions/reveal";
import type { PublicPerson } from "@/lib/domain/persons";

const telHref = (phone: string) => "tel:" + phone.replace(/[^\d+]/g, "");

function Details({ email, phone, notes }: { email?: string; phone?: string; notes?: string }) {
  if (!email && !phone && !notes) return null;
  return (
    <span className="sensitive person-details">
      {phone && (
        <a href={telHref(phone)}>
          <Phone aria-hidden="true" />
          {phone}
        </a>
      )}
      {email && (
        <a href={`mailto:${email}`}>
          <Mail aria-hidden="true" />
          {email}
        </a>
      )}
      {notes && <span className="prose-block">{notes}</span>}
    </span>
  );
}

/** People and general contact of a company; one reveal shows every phone and email (one log entry). */
export function CompanyContacts({ companyRef, persons, hasGeneral }: { companyRef: string; persons: PublicPerson[]; hasGeneral: boolean }) {
  const [result, setResult] = useState<RevealResult | null>(null);
  const [pending, startTransition] = useTransition();
  const revealed = result?.ok ? result : null;
  const canReveal = hasGeneral || persons.some((p) => p.hasContact);
  const byKey = new Map((revealed?.persons ?? []).map((p) => [p.key, p]));

  if (persons.length === 0 && !hasGeneral) {
    return (
      <div className="row">
        <span className="row-label">Brak danych kontaktowych</span>
      </div>
    );
  }

  return (
    <>
      {persons.map((p) => (
        <div key={p.id} className="row row-stack person-row">
          <span className="row-value" style={{ textAlign: "left" }}>
            <b>{p.name}</b>
            {p.role && <span className="footnote"> · {p.role}</span>}
          </span>
          {revealed && <Details email={byKey.get(p.id)?.email} phone={byKey.get(p.id)?.phone} notes={byKey.get(p.id)?.notes} />}
        </div>
      ))}
      {revealed && hasGeneral && (
        <div className="row row-stack person-row">
          <span className="row-label">Ogólny kontakt</span>
          <Details email={revealed.email} phone={revealed.phone} notes={revealed.otherContacts} />
        </div>
      )}
      {canReveal && (
        <div className="row row-stack">
          {revealed ? (
            <span className="reveal-stamp">{revealed.stamp}</span>
          ) : (
            <button
              type="button"
              className="btn btn-tinted btn-sm"
              style={{ justifySelf: "start" }}
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  try {
                    setResult(await revealContact({ companyRef }));
                  } catch {
                    setResult({ ok: false, error: "brak" });
                  }
                })
              }
            >
              <Eye aria-hidden="true" />
              {pending ? "Odsłaniam…" : persons.length > 1 ? "Pokaż telefony i maile" : "Pokaż kontakt"}
            </button>
          )}
          {result && !result.ok && (
            <span role="alert" className="field-error">
              {result.error === "limit"
                ? `Wykorzystano dzienny limit odsłonięć (${result.limit}). Spróbuj jutro.`
                : "Nie udało się pobrać kontaktu. Spróbuj ponownie za chwilę."}
            </span>
          )}
        </div>
      )}
    </>
  );
}
