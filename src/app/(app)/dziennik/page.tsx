import Link from "next/link";
import { Suspense } from "react";
import { CardSkeleton } from "@/components/Skeletons";
import { requireAdminPage } from "@/lib/auth/session";
import { contactRef } from "@/lib/domain/queries";
import { readLog } from "@/lib/log";
import { ACTION_LABELS, describeObject, filterLog, logActions, revealsTodayByUser, type LogFilter } from "@/lib/logview";
import { revealLimit } from "@/lib/reveal";
import { getSnapshot } from "@/lib/sheets/snapshot";

const LIMIT = 500;
const when = new Intl.DateTimeFormat("pl-PL", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Warsaw" });
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.slice(0, 100) || undefined;

async function Log({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdminPage();
  const sp = await searchParams;
  const filter: LogFilter = { email: one(sp.kto), action: one(sp.akcja), from: one(sp.od), to: one(sp.do) };
  const [log, s] = await Promise.all([readLog(), getSnapshot()]);

  const names = new Map<string, string>();
  for (const c of s.companies) if (c.id) names.set(c.id, c.name);
  for (const k of s.contacts) names.set(contactRef(k), [k.company, k.project].filter(Boolean).join(" · "));

  const today = revealsTodayByUser(log, new Date());
  const limit = revealLimit(s.settings);
  const entries = filterLog(log, filter, LIMIT);
  const filtered = Object.values(filter).some(Boolean);

  return (
    <div style={{ display: "grid", gap: 28, maxWidth: 860 }}>
      <section className="group">
        <h2 className="group-title">Dziś odsłonięte kontakty</h2>
        <div className="group-body card">
          {today.length === 0 ? (
            <div className="row">
              <span className="row-label">Nikt dziś nie odsłaniał kontaktów</span>
            </div>
          ) : (
            today.map((u) => (
              <Link key={u.email} href={`/dziennik?kto=${encodeURIComponent(u.email)}&akcja=odsloniecie_kontaktu`} className="row link-row">
                <span className="row-label">{u.email}</span>
                <span className="row-value" style={{ color: u.count >= limit ? "var(--danger)" : undefined, fontVariantNumeric: "tabular-nums" }}>
                  {u.count}
                </span>
              </Link>
            ))
          )}
        </div>
        <p className="group-foot">Limit dla przeglądających: {limit} dziennie. Edytorów i adminów limit nie dotyczy.</p>
      </section>

      <form className="group" method="get" action="/dziennik">
        <h2 className="group-title">Filtry</h2>
        <div className="fieldset card two">
          <div className="field">
            <label htmlFor="kto">Kto</label>
            <input id="kto" name="kto" type="search" placeholder="fragment maila" defaultValue={filter.email} autoComplete="off" />
          </div>
          <div className="field">
            <label htmlFor="akcja">Akcja</label>
            <select id="akcja" name="akcja" defaultValue={filter.action ?? ""}>
              <option value="">Wszystkie</option>
              {logActions(log).map((a) => (
                <option key={a} value={a}>
                  {ACTION_LABELS[a] ?? a}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="od">Od dnia</label>
            <input id="od" name="od" type="date" defaultValue={filter.from} />
          </div>
          <div className="field">
            <label htmlFor="do">Do dnia</label>
            <input id="do" name="do" type="date" defaultValue={filter.to} />
          </div>
        </div>
        <div className="actions" style={{ marginTop: 12 }}>
          <button type="submit" className="btn btn-filled btn-sm">
            Filtruj
          </button>
          {filtered && (
            <Link href="/dziennik" className="btn btn-gray btn-sm">
              Wyczyść filtry
            </Link>
          )}
        </div>
      </form>

      <section className="group">
        <h2 className="group-title">
          Wpisy · {entries.length}
          {entries.length === LIMIT && ` (najnowsze ${LIMIT})`}
        </h2>
        {entries.length === 0 ? (
          <div className="empty card">
            <strong>Brak wpisów{filtered && " dla tych filtrów"}</strong>
          </div>
        ) : (
          <div className="group-body card">
            {entries.map((e, i) => (
              <div key={`${e.time.getTime()}-${i}`} className="list-row">
                <span className="grow">
                  <span className="headline">{describeObject(e.object, names)}</span>
                  <span className="footnote" style={{ display: "block" }}>
                    {ACTION_LABELS[e.action] ?? e.action} · {e.email}
                  </span>
                </span>
                <time className="footnote" dateTime={e.time.toISOString()} style={{ fontVariantNumeric: "tabular-nums" }}>
                  {when.format(e.time)}
                </time>
              </div>
            ))}
          </div>
        )}
        <p className="group-foot">Pełny dziennik leży w ukrytej zakładce _Dziennik. Tę stronę widzą tylko admini.</p>
      </section>
    </div>
  );
}

export default function LogPage({ searchParams }: PageProps<"/dziennik">) {
  return (
    <div className="enter">
      <header className="page-head">
        <p className="eyebrow">Kto co odsłonił i zmienił</p>
        <h1 className="large-title">Dziennik</h1>
      </header>
      <Suspense fallback={<CardSkeleton />}>
        <Log searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
