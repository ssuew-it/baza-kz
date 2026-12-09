export function normName(s: string): string {
  return s.toLowerCase().replace(/\s+/g, " ").trim();
}

export function nextId(prefix: "F" | "K" | "Z" | "O", existing: string[]): string {
  const max = existing.reduce((acc, id) => {
    const match = id.trim().match(/^([A-Z])-(\d+)$/);
    return match && match[1] === prefix ? Math.max(acc, Number(match[2])) : acc;
  }, 0);
  return `${prefix}-${String(max + 1).padStart(4, "0")}`;
}
