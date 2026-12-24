import type { sheets_v4 } from "@googleapis/sheets";
import { columnLetter, columnOf } from "@/lib/domain/rows";
import { COOPERATION_TYPES, SHEETS, STATUSES, type TabKey } from "./schema";

type Request = sheets_v4.Schema$Request;
type Values = Partial<Record<TabKey, string[][]>>;
export type Dropdown = { tab: TabKey; key: string; list: readonly string[] } | { tab: TabKey; key: string; from: { tab: TabKey; key: string } };

export const DROPDOWNS: Dropdown[] = [
  { tab: "dostep", key: "role", list: ["edytor", "admin", "zablokowany"] },
  { tab: "kontakty", key: "status", list: STATUSES.map((s) => s.value) },
  { tab: "kontakty", key: "cooperationType", list: COOPERATION_TYPES },
  { tab: "kontakty", key: "company", from: { tab: "firmy", key: "name" } },
  { tab: "kontakty", key: "project", from: { tab: "projekty", key: "acronym" } },
  { tab: "osoby", key: "company", from: { tab: "firmy", key: "name" } },
];

const find = (values: Values, tab: TabKey, key: string) => {
  const col = columnOf(tab, values[tab] ?? [], key);
  if (!col) throw new Error(`Brak kolumny „${key}” w zakładce ${SHEETS[tab]}`);
  return col;
};

/** Cells that the dropdown would mark as wrong. */
export function invalidCells(d: Dropdown, values: Values): { row: number; value: string }[] {
  const allowed = new Set("list" in d ? d.list : find(values, d.from.tab, d.from.key).cells.slice(1).filter(Boolean));
  return find(values, d.tab, d.key)
    .cells.map((value, i) => ({ row: i + 1, value }))
    .filter(({ row, value }) => row > 1 && value !== "" && !allowed.has(value));
}

/** Sets the dropdown on the column wherever it currently is; cell contents are not touched. */
export function dropdownRequest(d: Dropdown, values: Values, sheetId: number): Request {
  const { index } = find(values, d.tab, d.key);
  const source = "from" in d ? columnLetter(find(values, d.from.tab, d.from.key).index) : "";
  const condition =
    "list" in d
      ? { type: "ONE_OF_LIST", values: d.list.map((v) => ({ userEnteredValue: v })) }
      : { type: "ONE_OF_RANGE", values: [{ userEnteredValue: `='${SHEETS[d.from.tab]}'!$${source}$2:$${source}` }] };
  return {
    setDataValidation: {
      range: { sheetId, startRowIndex: 1, startColumnIndex: index, endColumnIndex: index + 1 },
      rule: { condition, strict: true, showCustomUi: true, inputMessage: "Wybierz wartość z listy." },
    },
  };
}

export const PROTECTED_TABS = ["dostep", "dziennik", "push", "ustawienia", "zgloszenia"] as const satisfies readonly TabKey[];
