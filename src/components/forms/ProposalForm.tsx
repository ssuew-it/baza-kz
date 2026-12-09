"use client";

import { Lock } from "lucide-react";
import { useActionState, useDeferredValue, useState } from "react";
import { rejectProposal, submitProposal } from "@/app/actions/proposals";
import { findSimilar } from "@/lib/domain/similar";
import type { FormState } from "@/lib/writes";
import { FormMessage } from "./Field";

type Existing = { name: string; ref: string };

export function ProposalForm({ projects, existing, industries }: { projects: string[]; existing: Existing[]; industries: string[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitProposal, undefined);
  const v = state?.values ?? {};
  const [name, setName] = useState(v.company ?? "");
  const query = useDeferredValue(name);
  const similar = query.trim().length >= 3 ? findSimilar(existing, query) : [];
  const error = state?.errors?.company;

  return (
    <form action={action} className="proposal-form card" noValidate>
      <FormMessage message={state?.message} error />

      <div className="pf-field">
        <label htmlFor="company" className="pf-label">
          Jaka to firma? <span className="pf-required" aria-hidden="true">*</span>
        </label>
        <input
          id="company"
          name="company"
          className="pf-input pf-input-lg"
          placeholder="Nazwa firmy"
          autoComplete="off"
          autoFocus
          required
          defaultValue={v.company}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "company-error" : similar.length ? "company-similar" : undefined}
        />
        {error && (
          <span className="field-error" id="company-error">
            {error}
          </span>
        )}
        {similar.length > 0 && (
          <div className="similar" id="company-similar" role="status">
            <span>Podobna firma już jest w bazie. Sprawdź, zanim wyślesz:</span>
            <ul>
              {similar.map((c) => (
                <li key={c.ref}>
                  <a href={`/firma/${encodeURIComponent(c.ref)}`} target="_blank" rel="noopener noreferrer">
                    {c.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="pf-field">
        <label htmlFor="industry" className="pf-label">
          Branża <span className="pf-optional">opcjonalnie</span>
        </label>
        <input id="industry" name="industry" className="pf-input" list="industries" placeholder="np. gastronomia" defaultValue={v.industry} />
        <datalist id="industries">
          {industries.map((i) => (
            <option key={i} value={i} />
          ))}
        </datalist>
      </div>

      <fieldset className="pf-private">
        <legend className="pf-label">
          <Lock aria-hidden="true" />
          Do kogo się odezwać <span className="pf-optional">opcjonalnie</span>
        </legend>
        <p className="pf-help">Te dane widzą tylko edytorzy. W bazie będą ukryte za przyciskiem „Pokaż kontakt”.</p>
        <div className="pf-two">
          <div className="pf-sub">
            <label htmlFor="contactPerson">Osoba</label>
            <input id="contactPerson" name="contactPerson" className="pf-input" placeholder="np. Anna Nowak, marketing" defaultValue={v.contactPerson} autoComplete="off" />
          </div>
          <div className="pf-sub">
            <label htmlFor="contact">Mail, telefon albo inny sposób</label>
            <input id="contact" name="contact" className="pf-input" placeholder="np. anna@firma.pl" defaultValue={v.contact} autoComplete="off" />
          </div>
        </div>
      </fieldset>

      {projects.length > 0 && (
        <fieldset className="pf-field">
          <legend className="pf-label">
            Przy którym projekcie by się przydała? <span className="pf-optional">opcjonalnie</span>
          </legend>
          <div className="chips">
            <label className="chip">
              <input type="radio" name="project" value="" defaultChecked={!v.project} />
              <span>Przy dowolnym</span>
            </label>
            {projects.map((p) => (
              <label key={p} className="chip">
                <input type="radio" name="project" value={p} defaultChecked={v.project === p} />
                <span>{p}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="pf-field">
        <label htmlFor="note" className="pf-label">
          Skąd ich znasz i w czym mogą pomóc? <span className="pf-optional">opcjonalnie</span>
        </label>
        <textarea
          id="note"
          name="note"
          className="pf-input"
          rows={3}
          maxLength={1000}
          placeholder="np. Pracuję tam dorywczo, właściciel chętnie wspiera studenckie wydarzenia."
          defaultValue={v.note}
        />
      </div>

      <button type="submit" className="btn btn-filled btn-block" disabled={pending}>
        {pending ? "Wysyłam…" : "Wyślij do edytorów"}
      </button>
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
          <label htmlFor={`reason-${id}`}>Dlaczego? Zgłaszający zobaczy ten powód.</label>
          <input id={`reason-${id}`} name="reason" placeholder="np. już mamy ich w bazie jako…" maxLength={300} />
          {state?.errors?.reason && <span className="field-error">{state.errors.reason}</span>}
        </div>
        <button type="submit" className="btn btn-danger btn-sm" disabled={pending}>
          {pending ? "Odrzucam…" : "Odrzuć zgłoszenie"}
        </button>
      </form>
    </details>
  );
}
