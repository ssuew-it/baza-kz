"use client";

import { Archive, ArchiveRestore } from "lucide-react";
import { useActionState } from "react";
import { setCompanyArchived } from "@/app/actions/companies";
import type { FormState } from "@/lib/writes";

/** Archive / restore a company, with the server's error shown inline (success redirects). */
export function ArchiveToggle({ companyRef, archived }: { companyRef: string; archived: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    setCompanyArchived.bind(null, companyRef, !archived),
    undefined,
  );
  return (
    <form action={action} style={{ display: "grid", gap: 8, justifyItems: "start" }}>
      <button type="submit" className={archived ? "btn btn-tinted btn-sm" : "btn btn-danger btn-sm"} disabled={pending}>
        {archived ? <ArchiveRestore aria-hidden="true" /> : <Archive aria-hidden="true" />}
        {pending ? "Zapisuję…" : archived ? "Przywróć z archiwum" : "Przenieś do archiwum"}
      </button>
      {state?.message && (
        <span role="alert" className="field-error">
          {state.message}
        </span>
      )}
    </form>
  );
}
