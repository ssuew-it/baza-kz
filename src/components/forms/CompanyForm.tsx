"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveCompany } from "@/app/actions/companies";
import type { FormState } from "@/lib/writes";
import { Checkbox, FormMessage, TextArea, TextField } from "./Field";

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
      <div className="form-grid">
        <TextField name="name" label="Nazwa firmy" defaultValue={initial?.name} error={e.name} required className="span-2" />
        <TextField name="industry" label="Branża" defaultValue={initial?.industry} placeholder="np. gastronomia" />
        <TextField name="website" label="Strona www" defaultValue={initial?.website} inputMode="url" placeholder="https://" error={e.website} />
        <TextField
          name="logo"
          label="Logo (link)"
          defaultValue={initial?.logo}
          inputMode="url"
          error={e.logo}
          hint="Link do pliku w folderze „Baza KZ – logotypy” na Dysku."
        />
        <TextField
          name="mediapack"
          label="Mediapack (link do folderu)"
          defaultValue={initial?.mediapack}
          inputMode="url"
          error={e.mediapack}
        />
      </div>

      <h2 className="form-section">Kontakt</h2>
      <div className="form-grid">
        <TextField name="contactPerson" label="Osoba kontaktowa" defaultValue={initial?.contactPerson} placeholder="Imię, nazwisko, stanowisko" className="span-2" />
        <TextField name="email" label="Mail" type="email" inputMode="email" defaultValue={initial?.email} error={e.email} />
        <TextField name="phone" label="Telefon" type="tel" inputMode="tel" defaultValue={initial?.phone} />
        <TextArea name="otherContacts" label="Inne kontakty" defaultValue={initial?.otherContacts} className="span-2" />
      </div>

      <h2 className="form-section">Współpraca długoterminowa</h2>
      <Checkbox name="longTerm" label="To partner długoterminowy" defaultChecked={initial?.longTerm} />
      <div className="form-grid">
        <TextField name="caretaker" label="Opiekun" defaultValue={initial?.caretaker} />
        <TextField name="learners" label="Uczą się" defaultValue={initial?.learners.join(", ")} hint="Kilka osób oddziel przecinkami." />
        <TextArea name="brandGuidelines" label="Jak chcą być przedstawiani" defaultValue={initial?.brandGuidelines} className="span-2" />
        <TextArea name="notes" label="Notatki" defaultValue={initial?.notes} className="span-2" />
      </div>

      <div className="actions">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Zapisuję…" : companyRef ? "Zapisz zmiany" : "Dodaj firmę"}
        </button>
        <Link href={cancelHref} className="btn">
          Anuluj
        </Link>
      </div>
    </form>
  );
}
