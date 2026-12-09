"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveContact } from "@/app/actions/contacts";
import { COOPERATION_TYPES, STATUSES } from "@/lib/sheets/schema";
import type { FormState } from "@/lib/writes";
import { FormMessage, Section, SelectField, TextArea, TextField } from "./Field";

export type ContactFormValues = {
  company: string;
  project: string;
  date: string;
  contactedBy: string;
  status: string;
  usedContact: string;
  cooperationType: string;
  value: string;
  benefits: string;
  interests: string;
  concerns: string;
  afterNotes: string;
};

export function ContactForm({
  contactId,
  initial,
  companies,
  projects,
  cancelHref,
}: {
  contactId: string | null;
  initial: Partial<ContactFormValues>;
  companies: string[];
  projects: string[];
  cancelHref: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveContact.bind(null, contactId), undefined);
  const e = state?.errors ?? {};

  return (
    <form action={action} className="form" noValidate>
      <FormMessage message={state?.message} error />

      <Section title="Kontakt" two>
        <SelectField name="company" label="Firma" options={companies} defaultValue={initial.company} error={e.company} required />
        <SelectField name="project" label="Projekt" options={projects} defaultValue={initial.project} error={e.project} required />
        <TextField name="date" label="Data kontaktu" type="date" defaultValue={initial.date} error={e.date} />
        <TextField name="contactedBy" label="Kto kontaktował" defaultValue={initial.contactedBy} autoComplete="name" />
        <SelectField
          name="status"
          label="Status"
          options={STATUSES.map((s) => s.value)}
          defaultValue={initial.status}
          error={e.status}
          className="span-2"
        />
      </Section>

      <Section title="Współpraca" two>
        <SelectField
          name="cooperationType"
          label="Rodzaj współpracy"
          options={COOPERATION_TYPES}
          defaultValue={initial.cooperationType}
          error={e.cooperationType}
        />
        <TextField name="value" label="Wartość współpracy" defaultValue={initial.value} placeholder="np. 5000 zł albo 200 kaw" />
        <TextArea name="benefits" label="Świadczenia" defaultValue={initial.benefits} className="span-2" />
        <TextArea name="interests" label="Co ich interesuje" defaultValue={initial.interests} className="span-2" />
      </Section>

      <Section title="Notatki" footer="„Kontakt użyty” jest widoczny tylko po kliknięciu „Pokaż kontakt”.">
        <TextField name="usedContact" label="Kontakt użyty" defaultValue={initial.usedContact} hint="Który mail lub telefon zadziałał." />
        <TextArea name="concerns" label="Wątpliwości" defaultValue={initial.concerns} />
        <TextArea name="afterNotes" label="Informacja po współpracy" defaultValue={initial.afterNotes} />
      </Section>

      <div className="sticky-actions glass">
        <button type="submit" className="btn btn-filled" disabled={pending}>
          {pending ? "Zapisuję…" : contactId ? "Zapisz zmiany" : "Dodaj kontakt"}
        </button>
        <Link href={cancelHref} className="btn btn-gray">
          Anuluj
        </Link>
      </div>
    </form>
  );
}
