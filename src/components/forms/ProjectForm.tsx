"use client";

import { Archive, ArchiveRestore } from "lucide-react";
import { useActionState } from "react";
import { createProject, setProjectArchived } from "@/app/actions/projects";
import type { FormState } from "@/lib/writes";
import { FormMessage, Section, TextField } from "./Field";

export function ProjectForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createProject, undefined);
  const e = state?.errors ?? {};
  const ok = state?.message?.startsWith("Dodano");
  const d = (k: string) => state?.values?.[k];
  return (
    <form action={action} className="form" noValidate>
      <FormMessage message={state?.message} error={!ok} />
      <Section title="Nowy projekt" footer="Projekt od razu pojawi się na liście w formularzu kontaktu, a w arkuszu dostanie własny widok filtra." two>
        <TextField defaultValue={d("acronym")} name="acronym" label="Akronim" placeholder="np. ME27" error={e.acronym} required />
        <TextField defaultValue={d("fullName")} name="fullName" label="Pełna nazwa" placeholder="np. Mikołajki Ekonomiczne" />
        <TextField defaultValue={d("academicYear")} name="academicYear" label="Rok akademicki" placeholder="2026/27" />
        <TextField defaultValue={d("term")} name="term" label="Termin" placeholder="np. grudzień 2026" />
        <TextField defaultValue={d("coordinator")} name="coordinator" label="Koordynator" className="span-2" />
      </Section>
      <div className="actions">
        <button type="submit" className="btn btn-filled" disabled={pending}>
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
    <form action={action} style={{ display: "flex", alignItems: "center", gap: 8 }}>
      {state?.message && <span className="footnote">{state.message}</span>}
      <button type="submit" className="btn btn-gray btn-sm" disabled={pending} aria-label={archived ? `Przywróć ${acronym}` : `Archiwizuj ${acronym}`}>
        {archived ? <ArchiveRestore aria-hidden="true" /> : <Archive aria-hidden="true" />}
        {archived ? "Przywróć" : "Archiwizuj"}
      </button>
    </form>
  );
}
