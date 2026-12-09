export function TilesSkeleton() {
  return (
    <div className="tiles" aria-busy="true" aria-label="Wczytywanie">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="skeleton" style={{ height: 150 }} />
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Wczytywanie" style={{ display: "grid", gap: 12 }}>
      <div className="skeleton" style={{ height: 220, borderRadius: 22 }} />
      <div className="skeleton" style={{ height: 56 }} />
      <div className="skeleton" style={{ height: 56 }} />
    </div>
  );
}
