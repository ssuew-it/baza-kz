export function TilesSkeleton() {
  return (
    <div aria-busy="true" aria-label="Wczytywanie">
      <div className="skeleton" style={{ height: 46, borderRadius: 14, marginBottom: 40 }} />
      <div className="tiles">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="skeleton" style={{ height: 168 }} />
        ))}
      </div>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Wczytywanie" style={{ display: "grid", gap: 14 }}>
      <div className="skeleton" style={{ height: 200, borderRadius: 30 }} />
      <div className="skeleton" style={{ height: 56, borderRadius: 16 }} />
      <div className="skeleton" style={{ height: 56, borderRadius: 16 }} />
    </div>
  );
}
