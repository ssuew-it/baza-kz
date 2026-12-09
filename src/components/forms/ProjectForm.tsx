"use client";

import { useActionState } from "react";
import { createProject, setProjectArchived } from "@/app/actions/projects";
import type { FormState } from "@/lib/writes";
import { FormMessage, TextField } from "./Field";

export function ProjectForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createProject, undefined);
  const e = state?.errors ?? {};
  return (
    <form action={action} className="form" noValidate>
      <FormMessage message={state?.message} error={!state?.message?.startsWith("Dodano")} />
      <div className="form-grid">
        <TextField name="acronym" label="Akronim" placeholder="np. ME27" error={e.acronym} required />
        <TextField name="fullName" label="Pełna nazwa" placeholder="np. Mikołajki Ekonomiczne" />
        <TextField name="academicYear" label="Rok akademicki" placeholder="2026/27" />
        <TextField name="term" label="Termin" placeholder="np. grudzień 2026" />
        <TextField name="coordinator" label="Koordynator" className="span-2" />
      </div>
      <div className="actions">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Dodaję…" : "Dodaj projekt"}
        </button>
      </div>
    </form>
  );
}

export function ArchiveProjectButton({ acronym, archived }: { acronym: string; archived: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    setProjectArchived.bind(null, acronym, !archived),
    undefined,
  );
  return (
    <form action={action}>
      <button type="submit" className="btn btn-small" disabled={pending}>
        {archived ? "Przywróć" : "Archiwizuj"}
      </button>
      {state?.message && <span className="field-hint"> {state.message}</span>}
    </form>
  );
}
