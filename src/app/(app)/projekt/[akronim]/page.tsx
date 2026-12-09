import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, PhoneOff } from "lucide-react";
import { Suspense } from "react";
import { CompanyLogo } from "@/components/CompanyLogo";
import { formatDate } from "@/components/HistoryItem";
import { CardSkeleton } from "@/components/Skeletons";
import { statusColor } from "@/components/Status";
import { requireUser } from "@/lib/auth/session";
import { companyRef, projectSummary } from "@/lib/domain/queries";
import { getSnapshot } from "@/lib/sheets/snapshot";

const GROUP_LABEL: Record<string, string> = {
  "Udana współpraca": "Udane współprace",
  "Zainteresowany – nie na teraz": "Zainteresowani — nie na teraz",
  "Brak odpowiedzi": "Brak odpowiedzi",
  "Nie jest zainteresowany": "Niezainteresowani",
  "BARDZO nie zainteresowany": "Nie dzwonić",
  null: "Bez statusu",
};

async function Project({ params }: { params: Promise<{ akronim: string }> }) {
  await requireUser();
  const { akronim } = await params;
  const summary = projectSummary(await getSnapshot(), decodeURIComponent(akronim));
  if (!summary) notFound();
  const { project, total, groups } = summary;
  const success = groups.find((g) => g.status === "Udana współpraca")?.items.length ?? 0;

  return (
    <>
      <Link href="/projekty" className="back">
        <ChevronLeft aria-hidden="true" />
        Projekty
      </Link>
      <header className="page-head">
        <p className="eyebrow">
          Projekt {project.academicYear && `· ${project.academicYear}`} {project.term && `· ${project.term}`}
        </p>
        <h1 className="large-title">{project.fullName || project.acronym}</h1>
        <p className="subhead">
          <span className="project-tag" style={{ marginRight: 8 }}>
            {project.acronym}
          </span>
          {project.coordinator && <>Koordynator: {project.coordinator}</>}
        </p>
      </header>

      <div className="stat-row">
        <div className="stat card">
          <strong>{total}</strong>
          <span>firm w kontakcie</span>
        </div>
        <div className="stat card">
          <strong>{success}</strong>
          <span>udanych współprac</span>
        </div>
        <div className="stat card">
          <strong>{total ? Math.round((success / total) * 100) : 0}%</strong>
          <span>skuteczności</span>
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="empty card">
          <strong>Nikt jeszcze nie kontaktował się z firmami przy tym projekcie</strong>
        </div>
      ) : (
        groups.map((g) => (
          <section key={String(g.status)} className="group" style={{ marginTop: 26 }}>
            <h2 className="group-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span className="status-dot-lg" style={{ background: statusColor(g.status) }} aria-hidden="true" />
              {GROUP_LABEL[String(g.status)]} · {g.items.length}
            </h2>
            <div className="group-body card">
              {g.items.map(({ company, contact }) => (
                <Link key={company.name} href={`/firma/${encodeURIComponent(companyRef(company))}`} className="list-row link-row">
                  <CompanyLogo name={company.name} src={company.logo ? `/api/logo/${encodeURIComponent(companyRef(company))}` : null} />
                  <span className="grow">
                    <span className="headline">{company.name}</span>
                    <span className="footnote" style={{ display: "block" }}>
                      {[contact.date && formatDate(contact.date), contact.contactedBy, contact.value].filter(Boolean).join(" · ") || company.industry}
                    </span>
                  </span>
                  {g.status === "BARDZO nie zainteresowany" && <PhoneOff size={18} style={{ color: "var(--danger)" }} aria-label="Nie dzwonić" />}
                </Link>
              ))}
            </div>
          </section>
        ))
      )}
    </>
  );
}

export default function ProjectPage({ params }: PageProps<"/projekt/[akronim]">) {
  return (
    <div className="enter">
      <Suspense fallback={<CardSkeleton />}>
        <Project params={params} />
      </Suspense>
    </div>
  );
}
