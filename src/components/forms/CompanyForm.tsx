"use client";

import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { useActionState, useDeferredValue, useEffect, useRef, useState, type ComponentProps } from "react";
import { saveCompany } from "@/app/actions/companies";
import type { PersonInput } from "@/lib/domain/persons";
import { findSimilar } from "@/lib/domain/similar";
import type { FormState } from "@/lib/writes";
import { FormMessage, Section, TextArea } from "./Field";

export type CompanyFormValues = {
  name: string;
  industry: string;
  logo: string;
  website: string;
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

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_RE = /^https?:\/\/\S+$/i;
const CHECKS = {
  email: (v: string) => (v && !EMAIL.test(v) ? "To nie wygląda na adres e-mail." : ""),
  url: (v: string) => (v && !URL_RE.test(v) ? "Wklej pełny link zaczynający się od https://" : ""),
};

/** Labelled input that checks its format when the user leaves it (not on every keystroke). */
function Field({
  name,
  label,
  error,
  hint,
  check,
  className,
  ...input
}: { name: string; label: string; error?: string; hint?: string; check?: keyof typeof CHECKS; className?: string } & ComponentProps<"input">) {
  const [local, setLocal] = useState("");
  const shown = local || error;
  const id = input.id ?? name;
  return (
    <div className={`field ${className ?? ""}`} data-invalid={shown ? "" : undefined}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        aria-invalid={shown ? true : undefined}
        aria-describedby={shown ? `${id}-error` : hint ? `${id}-hint` : undefined}
        onBlur={(e) => check && setLocal(CHECKS[check](e.currentTarget.value.trim()))}
        onInput={() => local && setLocal("")}
        {...input}
      />
      {shown ? (
        <span className="field-error" id={`${id}-error`}>
          {shown}
        </span>
      ) : (
        hint && (
          <span className="field-hint" id={`${id}-hint`}>
            {hint}
          </span>
        )
      )}
    </div>
  );
}

function NameField({ initial, original, existing, error }: { initial?: string; original?: string; existing: ExistingCompany[]; error?: string }) {
  const [value, setValue] = useState(initial ?? "");
  const query = useDeferredValue(value);
  const similar = query.trim().length >= 3 ? findSimilar(existing, query, { excludeName: original }) : [];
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
          <span>Podobna firma już jest w bazie:</span>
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

type Row = PersonInput & { key: number };
let nextKey = 1;
const blank = (): Row => ({ key: nextKey++, id: "", name: "", role: "", email: "", phone: "", notes: "" });

function PersonsEditor({ initial, errors }: { initial: PersonInput[]; errors: Record<string, string> }) {
  const [rows, setRows] = useState<Row[]>(() => (initial.length ? initial.map((p) => ({ ...p, key: nextKey++ })) : [blank()]));
  const lastName = useRef<HTMLInputElement>(null);
  const added = useRef(false);
  useEffect(() => {
    if (added.current) lastName.current?.focus();
    added.current = false;
  }, [rows.length]);

  return (
    <section className="group">
      <h2 className="group-title">Osoby kontaktowe</h2>
      <div className="persons">
        {rows.map((p, i) => (
          <fieldset key={p.key} className="person card">
            <legend className="sr-only">Osoba {i + 1}</legend>
            <input type="hidden" name="person.id" value={p.id} />
            <div className="person-grid">
              <Field
                name="person.name"
                id={`person-${p.key}-name`}
                label="Imię i nazwisko"
                defaultValue={p.name}
                autoComplete="off"
                error={errors[`person.${i}.name`]}
                ref={i === rows.length - 1 ? lastName : undefined}
              />
              <Field name="person.role" id={`person-${p.key}-role`} label="Stanowisko" defaultValue={p.role} placeholder="np. marketing" autoComplete="off" />
              <Field
                name="person.email"
                id={`person-${p.key}-email`}
                label="Mail"
                type="email"
                inputMode="email"
                defaultValue={p.email}
                check="email"
                autoComplete="off"
                error={errors[`person.${i}.email`]}
              />
              <Field name="person.phone" id={`person-${p.key}-phone`} label="Telefon" type="tel" inputMode="tel" defaultValue={p.phone} autoComplete="off" />
              <Field
                name="person.notes"
                id={`person-${p.key}-notes`}
                label="Uwagi"
                defaultValue={p.notes}
                placeholder="np. odpisuje tylko rano, decyduje o budżecie"
                className="span-2"
                autoComplete="off"
              />
            </div>
            <button
              type="button"
              className="person-remove"
              onClick={() => setRows((r) => (r.length === 1 ? [blank()] : r.filter((x) => x.key !== p.key)))}
              aria-label={`Usuń osobę ${p.name || i + 1}`}
            >
              <Trash2 aria-hidden="true" />
              Usuń
            </button>
          </fieldset>
        ))}
        <button
          type="button"
          className="btn btn-tinted btn-sm person-add"
          onClick={() => {
            added.current = true;
            setRows((r) => [...r, blank()]);
          }}
        >
          <Plus aria-hidden="true" />
          Dodaj osobę
        </button>
      </div>
      <p className="group-foot">Imię i stanowisko widzi każdy. Mail, telefon i uwagi pokazują się dopiero po kliknięciu „Pokaż kontakt”.</p>
    </section>
  );
}

export function CompanyForm({
  companyRef,
  initial,
  initialPersons = [],
  cancelHref,
  existing,
  industries = [],
  proposalId,
}: {
  companyRef: string | null;
  initial?: CompanyFormValues;
  initialPersons?: PersonInput[];
  cancelHref: string;
  existing: ExistingCompany[];
  industries?: string[];
  /** Set when an editor accepts a proposal: saving the company marks it accepted. */
  proposalId?: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveCompany.bind(null, companyRef), undefined);
  const e = state?.errors ?? {};
  // After a failed submit, re-fill from what was typed (React resets uncontrolled fields after an action).
  const d = (k: Exclude<keyof CompanyFormValues, "longTerm" | "learners">) => (state?.values ? (state.values[k] ?? "") : initial?.[k]);
  const [longTerm, setLongTerm] = useState(Boolean(initial?.longTerm));
  const learners = state?.values ? (state.values.learners ?? "") : initial?.learners.join(", ");
  const persons: PersonInput[] = state?.values?.persons ? JSON.parse(state.values.persons) : initialPersons;
  const form = useRef<HTMLFormElement>(null);

  // After a failed save, take the user straight to the first field that needs fixing.
  useEffect(() => {
    if (!state?.errors) return;
    form.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
  }, [state]);

  return (
    <form ref={form} action={action} className="form" noValidate>
      <FormMessage message={state?.message} error />
      {Object.keys(e).length > 1 && <FormMessage message="Popraw zaznaczone pola i zapisz jeszcze raz." error />}
      {initialPersons.map((p) => p.id && <input key={p.id} type="hidden" name="person.shown" value={p.id} />)}
      {proposalId && <input type="hidden" name="proposalId" value={proposalId} />}

      <Section title="Firma" two footer="Wymagana jest tylko nazwa. Resztę możesz uzupełnić później.">
        <NameField initial={d("name")} original={initial?.name} existing={existing} error={e.name} />
        <Field name="industry" label="Branża" defaultValue={d("industry")} placeholder="np. gastronomia" list="company-industries" autoComplete="off" />
        <Field name="website" label="Strona www" type="url" inputMode="url" defaultValue={d("website")} placeholder="https://" check="url" error={e.website} />
      </Section>
      <datalist id="company-industries">
        {industries.map((i) => (
          <option key={i} value={i} />
        ))}
      </datalist>

      <PersonsEditor key={state?.values?.persons ?? "initial"} initial={persons} errors={e} />

      <Section title="Ogólny kontakt do firmy" two footer="Dane biura lub recepcji, kiedy nie chodzi o konkretną osobę.">
        <Field name="email" label="Mail" type="email" inputMode="email" defaultValue={d("email")} placeholder="np. biuro@firma.pl" check="email" error={e.email} />
        <Field name="phone" label="Telefon" type="tel" inputMode="tel" defaultValue={d("phone")} />
        <TextArea name="otherContacts" label="Inne kanały" defaultValue={d("otherContacts")} placeholder="np. Instagram, formularz na stronie" className="span-2" />
      </Section>

      <Section title="Materiały" two footer="Linki do Dysku Google: plik z logo i folder z mediapackiem.">
        <Field name="logo" label="Logo" type="url" inputMode="url" defaultValue={d("logo")} placeholder="https://drive.google.com/…" check="url" error={e.logo} />
        <Field name="mediapack" label="Mediapack" type="url" inputMode="url" defaultValue={d("mediapack")} placeholder="https://drive.google.com/…" check="url" error={e.mediapack} />
      </Section>

      <section className="group">
        <h2 className="group-title">Współpraca długoterminowa</h2>
        <div className={`fieldset card${longTerm ? " two" : ""}`}>
          <label className="switch-row span-2">
            <span>
              Stały partner Samorządu
              <span className="field-hint" style={{ display: "block" }}>
                Firma trafi do zakładki Partnerzy zamiast do Bazy.
              </span>
            </span>
            <input type="checkbox" role="switch" className="switch" name="longTerm" checked={longTerm} onChange={(ev) => setLongTerm(ev.target.checked)} />
          </label>
          {longTerm ? (
            <>
              <Field name="caretaker" label="Opiekun" defaultValue={d("caretaker")} placeholder="Kto z Samorządu prowadzi współpracę" />
              <Field name="learners" label="Uczą się" defaultValue={learners} hint="Kilka osób oddziel przecinkami." />
              <TextArea name="brandGuidelines" label="Jak chcą być przedstawiani" defaultValue={d("brandGuidelines")} className="span-2" />
            </>
          ) : (
            // Hidden while switched off, but kept: turning the switch off must not wipe these fields.
            <>
              <input type="hidden" name="caretaker" value={d("caretaker") ?? ""} />
              <input type="hidden" name="learners" value={learners ?? ""} />
              <input type="hidden" name="brandGuidelines" value={d("brandGuidelines") ?? ""} />
            </>
          )}
        </div>
      </section>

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
