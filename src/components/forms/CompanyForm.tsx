"use client";

import Link from "next/link";
import { useActionState } from "react";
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

export function CompanyForm({
  companyRef,
  initial,
  cancelHref,
}: {
  companyRef: string | null;
  initial?: CompanyFormValues;
  cancelHref: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveCompany.bind(null, companyRef), undefined);
  const e = state?.errors ?? {};

  return (
    <form action={action} className="form" noValidate>
      <FormMessage message={state?.message} error />

      <Section title="Firma" two>
        <TextField name="name" label="Nazwa firmy" defaultValue={initial?.name} error={e.name} required className="span-2" />
        <TextField name="industry" label="Branża" defaultValue={initial?.industry} placeholder="np. gastronomia" />
        <TextField name="website" label="Strona www" defaultValue={initial?.website} inputMode="url" placeholder="https://" error={e.website} />
      </Section>

      <Section title="Materiały" footer="Linki do Dysku Google: plik z logo i folder z mediapackiem." two>
        <TextField name="logo" label="Logo" defaultValue={initial?.logo} inputMode="url" placeholder="https://drive.google.com/…" error={e.logo} />
        <TextField name="mediapack" label="Mediapack" defaultValue={initial?.mediapack} inputMode="url" placeholder="https://drive.google.com/…" error={e.mediapack} />
      </Section>

      <Section title="Kontakt" two>
        <TextField name="contactPerson" label="Osoba kontaktowa" defaultValue={initial?.contactPerson} placeholder="Imię, nazwisko, stanowisko" className="span-2" />
        <TextField name="email" label="Mail" type="email" inputMode="email" defaultValue={initial?.email} error={e.email} />
        <TextField name="phone" label="Telefon" type="tel" inputMode="tel" defaultValue={initial?.phone} />
        <TextArea name="otherContacts" label="Inne kontakty" defaultValue={initial?.otherContacts} className="span-2" />
      </Section>

      <Section title="Współpraca długoterminowa" two>
        <Switch name="longTerm" label="Partner długoterminowy" defaultChecked={initial?.longTerm} className="span-2" />
        <TextField name="caretaker" label="Opiekun" defaultValue={initial?.caretaker} />
        <TextField name="learners" label="Uczą się" defaultValue={initial?.learners.join(", ")} hint="Kilka osób oddziel przecinkami." />
        <TextArea name="brandGuidelines" label="Jak chcą być przedstawiani" defaultValue={initial?.brandGuidelines} className="span-2" />
      </Section>

      <Section title="Notatki">
        <TextArea name="notes" label="Notatki" defaultValue={initial?.notes} />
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
