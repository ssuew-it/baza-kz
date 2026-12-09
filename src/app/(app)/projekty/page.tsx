import { Suspense } from "react";
import { ArchiveProjectButton, ProjectForm } from "@/components/forms/ProjectForm";
import { CardSkeleton } from "@/components/Skeletons";
import { requireEditorPage } from "@/lib/auth/session";
import { getSnapshot } from "@/lib/sheets/snapshot";

async function Projects() {
  await requireEditorPage();
  const s = await getSnapshot();
  const projects = [...s.projects].sort((a, b) => Number(a.archived) - Number(b.archived) || a.acronym.localeCompare(b.acronym));
  return (
    <>
      <div className="list-rows">
        {projects.map((p) => (
          <div key={p.acronym} className="list-row" style={{ opacity: p.archived ? 0.6 : 1 }}>
            <span className="stamp">{p.acronym}</span>
            <span className="grow">
              {p.fullName || "—"}
              {p.academicYear && <span className="field-hint"> · {p.academicYear}</span>}
            </span>
            <ArchiveProjectButton acronym={p.acronym} archived={p.archived} />
          </div>
        ))}
      </div>
      <h2 className="section-title">Nowy projekt</h2>
      <ProjectForm />
    </>
  );
}

export default function ProjectsPage() {
  return (
    <>
      <p className="eyebrow">Dla edytorów</p>
      <h1 className="page-title">Projekty</h1>
      <Suspense fallback={<CardSkeleton />}>
        <Projects />
      </Suspense>
    </>
  );
}
