export function normName(s: string): string {
  return s.toLowerCase().replace(/\s+/g, " ").trim();
}

/** Short stable hash of a row's identifying text (for rows added by hand without ID). */
export function fingerprint(parts: string[]): string {
  const text = parts.map(normName).join("|");
  let hash = 5381;
  for (let i = 0; i < text.length; i++) hash = ((hash * 33) ^ text.charCodeAt(i)) >>> 0;
  return hash.toString(36);
}

export function nextId(prefix: "F" | "K" | "Z" | "O", existing: string[]): string {
  const max = existing.reduce((acc, id) => {
    const match = id.trim().match(/^([A-Z])-(\d+)$/);
    return match && match[1] === prefix ? Math.max(acc, Number(match[2])) : acc;
  }, 0);
  return `${prefix}-${String(max + 1).padStart(4, "0")}`;
}
