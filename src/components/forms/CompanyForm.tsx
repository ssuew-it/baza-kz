"use client";

import Link from "next/link";
import { useActionState, useDeferredValue, useState } from "react";
import { findSimilar } from "@/lib/domain/similar";
import { saveCompany } from "@/app/actions/companies";
import type { FormState } from "@/lib/writes";
import { FormMessage, Section, Switch, TextArea, TextField } from "./Field";

export type CompanyFormValues = {
  name: string;
  industry: string;
  logo: string;
  website: string;
  contactPerson: string;
  email: string;
  phone: string;
  otherContacts: string;
  mediapack: string;
  longTerm: boolean;
  caretaker: string;
  learners: string[];
  brandGuidelines: string;
  notes: string;
};

export type ExistingCompany = { name: string; ref: string };

function NameField({
  initial,
  original,
  existing,
  error,
}: {
  initial?: string;
  original?: string;
  existing: ExistingCompany[];
  error?: string;
}) {
  const [value, setValue] = useState(initial ?? "");
  const query = useDeferredValue(value);
  const similar = findSimilar(existing, query, { excludeName: original });
  return (
    <div className="field span-2" data-invalid={error ? "" : undefined}>
      <label htmlFor="name">Nazwa firmy</label>
      <input
        id="name"
        name="name"
        required
        autoComplete="off"
        defaultValue={initial}
        onChange={(e) => setValue(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "name-error" : undefined}
      />
      {error && (
        <span className="field-error" id="name-error">
          {error}
        </span>
      )}
      {similar.length > 0 && (
        <div className="similar" role="status">
          <span>Czy chodziło o firmę, która już jest w bazie?</span>
          <ul>
            {similar.map((c) => (
              <li key={c.ref}>
                <a href={`/firma/${encodeURIComponent(c.ref)}`} target="_blank" rel="noopener noreferrer">
                  {c.name}
                </a>
              </li>
            ))}
          </ul>
          <label className="check" style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 600 }}>
            <input type="checkbox" name="confirmDistinct" /> To na pewno inna firma
          </label>
        </div>
      )}
    </div>
  );
}

export function CompanyForm({
  companyRef,
  initial,
  cancelHref,
  existing,
  proposalId,
}: {
  companyRef: string | null;
  initial?: CompanyFormValues;
  cancelHref: string;
  existing: ExistingCompany[];
  /** Set when an editor accepts a proposal: saving the company marks it accepted. */
  proposalId?: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveCompany.bind(null, companyRef), undefined);
  const e = state?.errors ?? {};
  // After a failed submit, re-fill from what was typed (React resets uncontrolled fields after an action).
  const d = (k: Exclude<keyof CompanyFormValues, "longTerm" | "learners">) => (state?.values ? (state.values[k] ?? "") : initial?.[k]);
  const longTerm = state?.values ? state.values.longTerm === "on" : initial?.longTerm;
  const learners = state?.values ? (state.values.learners ?? "") : initial?.learners.join(", ");

  return (
    <form action={action} className="form" noValidate>
      <FormMessage message={state?.message} error />
      {proposalId && <input type="hidden" name="proposalId" value={proposalId} />}

      <Section title="Firma" two>
        <NameField initial={d("name")} original={initial?.name} existing={existing} error={e.name} />
        <TextField name="industry" label="Branża" defaultValue={d("industry")} placeholder="np. gastronomia" />
        <TextField name="website" label="Strona www" defaultValue={d("website")} inputMode="url" placeholder="https://" error={e.website} />
      </Section>

      <Section title="Materiały" footer="Linki do Dysku Google: plik z logo i folder z mediapackiem." two>
        <TextField name="logo" label="Logo" defaultValue={d("logo")} inputMode="url" placeholder="https://drive.google.com/…" error={e.logo} />
        <TextField name="mediapack" label="Mediapack" defaultValue={d("mediapack")} inputMode="url" placeholder="https://drive.google.com/…" error={e.mediapack} />
      </Section>

      <Section title="Kontakt" two>
        <TextField name="contactPerson" label="Osoba kontaktowa" defaultValue={d("contactPerson")} placeholder="Imię, nazwisko, stanowisko" className="span-2" />
        <TextField name="email" label="Mail" type="email" inputMode="email" defaultValue={d("email")} error={e.email} />
        <TextField name="phone" label="Telefon" type="tel" inputMode="tel" defaultValue={d("phone")} />
        <TextArea name="otherContacts" label="Inne kontakty" defaultValue={d("otherContacts")} className="span-2" />
      </Section>

      <Section title="Współpraca długoterminowa" two>
        <Switch name="longTerm" label="Partner długoterminowy" defaultChecked={longTerm} className="span-2" />
        <TextField name="caretaker" label="Opiekun" defaultValue={d("caretaker")} />
        <TextField name="learners" label="Uczą się" defaultValue={learners} hint="Kilka osób oddziel przecinkami." />
        <TextArea name="brandGuidelines" label="Jak chcą być przedstawiani" defaultValue={d("brandGuidelines")} className="span-2" />
      </Section>

      <Section title="Notatki">
        <TextArea name="notes" label="Notatki" defaultValue={d("notes")} />
      </Section>

      <div className="sticky-actions glass">
        <button type="submit" className="btn btn-filled" disabled={pending}>
          {pending ? "Zapisuję…" : companyRef ? "Zapisz zmiany" : "Dodaj firmę"}
        </button>
        <Link href={cancelHref} className="btn btn-gray">
          Anuluj
        </Link>
      </div>
    </form>
  );
}
