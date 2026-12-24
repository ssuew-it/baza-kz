import type { CSSProperties, ReactNode } from "react";
import { SheetLoader } from "./SheetLoader";

/** Placeholders shaped like the screen they stand in for, so content lands where the eye already is. */

function Bone({ w, h = 14, r = 7 }: { w: number | string; h?: number; r?: number }) {
  return <span className="bone" style={{ width: w, height: h, borderRadius: r }} />;
}

/** `i` staggers the pulse, so it runs through the list instead of flashing everywhere at once. */
const nth = (i: number) => ({ "--i": i }) as CSSProperties;

function Loading({ children }: { children: ReactNode }) {
  return (
    <div className="loading">
      <SheetLoader />
      <div aria-hidden="true">{children}</div>
    </div>
  );
}

function TileBones({ count }: { count: number }) {
  return (
    <div className="tiles">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="tile card bones" style={nth(i)}>
          <Bone w={56} h={56} r={15} />
          <div className="bone-lines">
            <Bone w={`${[72, 54, 64, 80][i % 4]}%`} h={18} />
            <Bone w={`${[38, 46, 30, 42][i % 4]}%`} />
          </div>
          <div className="tile-foot">
            <Bone w={64} h={12} />
            <Bone w={72} h={22} r={11} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TilesSkeleton({ toolbar = false }: { toolbar?: boolean }) {
  return (
    <Loading>
      {toolbar && (
        <>
          <div className="actions bones" style={{ marginBottom: 18 }}>
            <Bone w={128} h={36} r={18} />
            <Bone w={104} h={36} r={18} />
          </div>
          <div className="bones" style={{ marginBottom: 46 }}>
            <Bone w="100%" h={46} r={14} />
          </div>
        </>
      )}
      <TileBones count={toolbar ? 6 : 3} />
    </Loading>
  );
}

function RowBones({ count }: { count: number }) {
  return (
    <section className="group">
      <div className="group-title bones">
        <Bone w={140} />
      </div>
      <div className="group-body card">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="list-row bones" style={nth(i)}>
            <span className="grow bone-lines">
              <Bone w={`${[46, 60, 38, 52][i % 4]}%`} h={16} />
              <Bone w={`${[28, 34, 24][i % 3]}%`} h={12} />
            </span>
            <Bone w={56} h={12} />
          </div>
        ))}
      </div>
    </section>
  );
}

export function ListSkeleton() {
  return (
    <Loading>
      <RowBones count={6} />
    </Loading>
  );
}

export function CompanySkeleton() {
  return (
    <Loading>
      <div className="profile card bones">
        <div className="profile-id">
          <Bone w={84} h={84} r={22} />
          <div className="bone-lines grow">
            <Bone w="min(320px, 80%)" h={32} r={10} />
            <Bone w={120} />
          </div>
        </div>
        <div className="actions">
          <Bone w={150} h={36} r={18} />
          <Bone w={110} h={36} r={18} />
        </div>
      </div>
      <div className="layout-2">
        <div>
          <RowBones count={2} />
        </div>
        <div>
          <RowBones count={4} />
        </div>
      </div>
    </Loading>
  );
}

export function FormSkeleton() {
  return (
    <Loading>
      <div style={{ display: "grid", gap: 28 }}>
        {[4, 5].map((n) => (
          <div key={n} className="card" style={{ padding: 20, display: "grid", gap: 22 }}>
            {Array.from({ length: n }, (_, i) => (
              <div key={i} className="bone-lines bones" style={nth(i)}>
                <Bone w={96} h={12} />
                <Bone w="100%" h={24} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </Loading>
  );
}
