import { indexed } from "./indexed";

// Polish legal forms, already lowercased, diacritics stripped and punctuation turned into spaces.
const LEGAL_FORMS = [
  "spolka z ograniczona odpowiedzialnoscia",
  "spolka akcyjna",
  "spolka komandytowa",
  "spolka komandytowo akcyjna",
  "spolka jawna",
  "spolka cywilna",
  "sp z o o",
  "sp z oo",
  "sp zoo",
  "s a",
  "sa",
  "sp k",
  "spk",
  "sp j",
  "spj",
  "s c",
  "sc",
  "sp",
];

const LEGAL_RE = new RegExp(`(^| )(${LEGAL_FORMS.map((f) => f.replace(/ /g, " ")).join("|")})(?= |$)`, "g");

/** Name reduced to what identifies the business: no case, Polish diacritics, punctuation or legal form. */
export function canonicalName(name: string): string {
  const plain = name
    .toLowerCase()
    .replace(/ł/g, "l")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  return plain.replace(LEGAL_RE, " ").replace(/\s+/g, " ").trim();
}

function bigrams(s: string): Map<string, number> {
  const text = s.replace(/ /g, "");
  const map = new Map<string, number>();
  for (let i = 0; i < text.length - 1; i++) {
    const g = text.slice(i, i + 2);
    map.set(g, (map.get(g) ?? 0) + 1);
  }
  return map;
}

/** Sørensen–Dice coefficient on character bigrams (0..1). */
export function similarity(a: string, b: string): number {
  return a === b ? 1 : dice(bigrams(a), bigrams(b));
}

function dice(A: Map<string, number>, B: Map<string, number>): number {
  let sizeA = 0;
  let sizeB = 0;
  let overlap = 0;
  for (const n of A.values()) sizeA += n;
  for (const n of B.values()) sizeB += n;
  if (sizeA + sizeB === 0) return 0;
  for (const [g, n] of A) overlap += Math.min(n, B.get(g) ?? 0);
  return (2 * overlap) / (sizeA + sizeB);
}

/** Canonical names and their bigrams, computed once per company list (forms compare on every keystroke). */
const nameIndex = indexed((companies: readonly { name: string }[]) =>
  companies.map((c) => {
    const canon = canonicalName(c.name);
    return { canon, grams: bigrams(canon) };
  }),
);

export const SIMILAR_THRESHOLD = 0.72;

/** Existing companies whose name is probably the same business as `name`, best match first. */
export function findSimilar<T extends { name: string }>(
  companies: T[],
  name: string,
  opts: { excludeName?: string; limit?: number } = {},
): T[] {
  const wanted = canonicalName(name);
  if (wanted.length < 2) return [];
  const exclude = opts.excludeName ? canonicalName(opts.excludeName) : null;
  const grams = bigrams(wanted);
  return nameIndex(companies)
    .map((entry, i) => ({ c: companies[i], score: entry.canon === exclude ? 0 : entry.canon === wanted ? 1 : dice(entry.grams, grams) }))
    .filter(({ score }) => score >= SIMILAR_THRESHOLD)
    .sort((a, b) => b.score - a.score)
    .slice(0, opts.limit ?? 3)
    .map(({ c }) => c);
}
