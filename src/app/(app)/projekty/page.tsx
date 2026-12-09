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
    <div style={{ display: "grid", gap: 28, maxWidth: 720 }}>
      <section className="group">
        <h2 className="group-title">Projekty · {projects.length}</h2>
        <div className="group-body card">
          {projects.map((p) => (
            <div key={p.acronym} className="list-row" style={{ opacity: p.archived ? 0.55 : 1 }}>
              <span className="project-tag">{p.acronym}</span>
              <span className="grow">
                {p.fullName || "—"}
                {p.academicYear && <span className="footnote"> · {p.academicYear}</span>}
              </span>
              <ArchiveProjectButton acronym={p.acronym} archived={p.archived} />
            </div>
          ))}
        </div>
        <p className="group-foot">Zarchiwizowane projekty nie pojawiają się w formularzu nowego kontaktu.</p>
      </section>
      <ProjectForm />
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <div className="enter">
      <header className="page-head">
        <p className="eyebrow">Dla edytorów</p>
        <h1 className="large-title">Projekty</h1>
      </header>
      <Suspense fallback={<CardSkeleton />}>
        <Projects />
      </Suspense>
    </div>
  );
}
