/** Memoizes a value derived from one snapshot array, so lists do not rescan it for every item. */
export function indexed<T, R extends object>(build: (rows: readonly T[]) => R): (rows: readonly T[]) => R {
  const seen = new WeakMap<readonly T[], R>();
  return (rows) => {
    let value = seen.get(rows);
    if (!value) seen.set(rows, (value = build(rows)));
    return value;
  };
}

/** Rows grouped by `key`, in their original order. Rows with an empty key are left out. */
export function groupBy<T>(rows: readonly T[], key: (row: T) => string): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const row of rows) {
    const k = key(row);
    if (!k) continue;
    const list = map.get(k);
    if (list) list.push(row);
    else map.set(k, [row]);
  }
  return map;
}

/** First row for each `key`. */
export function firstBy<T>(rows: readonly T[], key: (row: T) => string): Map<string, T> {
  const map = new Map<string, T>();
  for (const row of rows) {
    const k = key(row);
    if (k && !map.has(k)) map.set(k, row);
  }
  return map;
}
