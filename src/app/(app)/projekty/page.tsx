import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Suspense } from "react";
import { ArchiveProjectButton, ProjectForm } from "@/components/forms/ProjectForm";
import { CardSkeleton } from "@/components/Skeletons";
import { roleAtLeast } from "@/lib/auth/domain";
import { requireUser } from "@/lib/auth/session";
import { normName } from "@/lib/domain/ids";
import { getSnapshot } from "@/lib/sheets/snapshot";

async function Projects() {
  const user = await requireUser();
  const canEdit = roleAtLeast(user.role, "edytor");
  const s = await getSnapshot();
  const projects = [...s.projects]
    .filter((p) => canEdit || !p.archived)
    .sort((a, b) => Number(a.archived) - Number(b.archived) || b.acronym.slice(-2).localeCompare(a.acronym.slice(-2)) || a.acronym.localeCompare(b.acronym));
  const companiesIn = (acronym: string) =>
    new Set(s.contacts.filter((c) => normName(c.project) === normName(acronym)).map((c) => normName(c.company))).size;

  return (
    <div style={{ display: "grid", gap: 28, maxWidth: 720 }}>
      <section className="group">
        <h2 className="group-title">Projekty · {projects.length}</h2>
        <div className="group-body card">
          {projects.map((p) => (
            <div key={p.acronym} className="list-row" style={{ opacity: p.archived ? 0.55 : 1 }}>
              <Link href={`/projekt/${encodeURIComponent(p.acronym)}`} className="grow link-row-inner">
                <span className="project-tag">{p.acronym}</span>
                <span className="grow">
                  <span className="headline">{p.fullName || p.acronym}</span>
                  <span className="footnote" style={{ display: "block" }}>
                    {companiesIn(p.acronym)} firm{p.academicYear && ` · ${p.academicYear}`}
                    {p.archived && " · w archiwum"}
                  </span>
                </span>
                <ChevronRight size={18} style={{ color: "var(--label-3)" }} aria-hidden="true" />
              </Link>
              {canEdit && <ArchiveProjectButton acronym={p.acronym} archived={p.archived} />}
            </div>
          ))}
        </div>
        {canEdit && <p className="group-foot">Zarchiwizowane projekty nie pojawiają się w formularzu nowego kontaktu.</p>}
      </section>
      {canEdit && <ProjectForm />}
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <div className="enter">
      <header className="page-head">
        <p className="eyebrow">Kto, z kim i z jakim skutkiem</p>
        <h1 className="large-title">Projekty</h1>
      </header>
      <Suspense fallback={<CardSkeleton />}>
        <Projects />
      </Suspense>
    </div>
  );
}
