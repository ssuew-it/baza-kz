import { HEADERS, type TabKey } from "@/lib/sheets/schema";
import { normName } from "./ids";

type Values = Record<string, unknown>;

function cell(value: unknown): string {
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  if (Array.isArray(value)) return value.join(", ");
  if (value == null) return "";
  return String(value);
}

function keyFor(tab: TabKey, header: string): string | undefined {
  return HEADERS[tab].find((c) => c.header === header.trim())?.key;
}

/** New row in the order of the sheet's CURRENT header row (columns may have been rearranged by hand). */
export function toRow(tab: TabKey, values: Values, headerRow: string[]): string[] {
  return headerRow.map((header) => {
    const key = keyFor(tab, header);
    return key ? cell(values[key]) : "";
  });
}

/** Updates only the keys present in `values`; columns unknown to the app keep their content. */
export function mergeRow(tab: TabKey, existing: string[], values: Values, headerRow: string[]): string[] {
  return headerRow.map((header, i) => {
    const key = keyFor(tab, header);
    if (key && key in values) return cell(values[key]);
    return existing[i] ?? "";
  });
}

/** `column` is a whole sheet column including its header; returns the 1-based row number. */
export function findRowById(column: string[], id: string): number | null {
  if (!id) return null;
  const index = column.findIndex((value, i) => i > 0 && String(value ?? "").trim() === id);
  return index > 0 ? index + 1 : null;
}

export function findRowByName(column: string[], name: string): number | null {
  const wanted = normName(name);
  const index = column.findIndex((value, i) => i > 0 && normName(String(value ?? "")) === wanted);
  return index > 0 ? index + 1 : null;
}

export function renameCascadeRows(companyColumn: string[], oldName: string): number[] {
  const wanted = normName(oldName);
  const rows: number[] = [];
  companyColumn.forEach((value, i) => {
    if (i > 0 && normName(String(value ?? "")) === wanted) rows.push(i + 1);
  });
  return rows;
}

export function columnLetter(index: number): string {
  let n = index + 1;
  let out = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

/** Column of `key` in a sheet's values (array of rows), by header text. */
export function columnOf(tab: TabKey, values: string[][], key: string): { index: number; cells: string[] } | null {
  const header = HEADERS[tab].find((c) => c.key === key)?.header;
  const index = (values[0] ?? []).findIndex((h) => String(h ?? "").trim() === header);
  if (index < 0) return null;
  return { index, cells: values.map((row) => String(row[index] ?? "")) };
}
