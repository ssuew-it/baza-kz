"use client";

import { useActionState } from "react";
import { rejectProposal, submitProposal } from "@/app/actions/proposals";
import type { FormState } from "@/lib/writes";
import { FormMessage, Section, SelectField, TextArea, TextField } from "./Field";

export function ProposalForm({ projects }: { projects: string[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitProposal, undefined);
  const e = state?.errors ?? {};
  const d = (k: string) => state?.values?.[k];
  return (
    <form action={action} className="form" noValidate>
      <FormMessage message={state?.message} error />
      <Section title="Firma" two>
        <TextField name="company" label="Nazwa firmy" defaultValue={d("company")} error={e.company} required />
        <TextField name="industry" label="Branża" defaultValue={d("industry")} placeholder="np. gastronomia" />
      </Section>
      <Section title="Do kogo się odezwać" footer="Mail czy telefon zobaczą tylko edytorzy. Do bazy trafią dopiero po ich akceptacji." two>
        <TextField name="contactPerson" label="Osoba kontaktowa" defaultValue={d("contactPerson")} placeholder="Imię, stanowisko" />
        <TextField name="contact" label="Kontakt" defaultValue={d("contact")} placeholder="mail, telefon albo „przez Instagram”" />
      </Section>
      <Section title="Kontekst">
        <SelectField name="project" label="Przy jakim projekcie się przyda" options={projects} placeholder="Dowolny / nie wiem" defaultValue={d("project")} />
        <TextArea name="note" label="Skąd ich znasz, czym mogą pomóc" defaultValue={d("note")} />
      </Section>
      <div className="sticky-actions glass">
        <button type="submit" className="btn btn-filled" disabled={pending}>
          {pending ? "Wysyłam…" : "Wyślij zgłoszenie"}
        </button>
      </div>
    </form>
  );
}

export function RejectProposal({ id }: { id: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(rejectProposal.bind(null, id), undefined);
  return (
    <details className="reject">
      <summary className="btn btn-gray btn-sm">Odrzuć</summary>
      <form action={action} className="reject-form">
        <FormMessage message={state?.message} error />
        <div className="field" data-invalid={state?.errors?.reason ? "" : undefined}>
          <label htmlFor={`reason-${id}`}>Powód (zobaczy go zgłaszający)</label>
          <input id={`reason-${id}`} name="reason" placeholder="np. już jest w bazie jako…" maxLength={300} />
          {state?.errors?.reason && <span className="field-error">{state.errors.reason}</span>}
        </div>
        <button type="submit" className="btn btn-danger btn-sm" disabled={pending}>
          {pending ? "Odrzucam…" : "Odrzuć zgłoszenie"}
        </button>
      </form>
    </details>
  );
}
