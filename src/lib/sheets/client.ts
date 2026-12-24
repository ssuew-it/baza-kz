import "server-only";
import type { sheets_v4 } from "@googleapis/sheets";
import type { drive_v3 } from "@googleapis/drive";
import type { JWT } from "google-auth-library";
import { env } from "@/lib/env";
import { withRetry } from "@/lib/retry";
import { a1, type Cell } from "@/lib/domain/rows";
import { SHEETS, type TabKey } from "./schema";

/**
 * The only module that talks to Google. Everything else works on plain values.
 * The Google libraries take about a second to load, so they are imported on first use: a page served
 * from the cache never pays for them.
 */

let authClient: Promise<JWT> | undefined;

async function createAuth(): Promise<JWT> {
  const { JWT } = await import("google-auth-library");
  return new JWT({
    email: env.GOOGLE_SA_EMAIL,
    key: env.GOOGLE_SA_PRIVATE_KEY,
    scopes: [
      "https://www.googleapis.com/auth/spreadsheets",
      "https://www.googleapis.com/auth/drive.readonly",
    ],
  });
}
const auth = () => (authClient ??= createAuth());

async function sheetsApi(): Promise<sheets_v4.Sheets> {
  const [{ sheets }, client] = await Promise.all([import("@googleapis/sheets"), auth()]);
  return sheets({ version: "v4", auth: client });
}

export async function driveApi(): Promise<drive_v3.Drive> {
  const [{ drive }, client] = await Promise.all([import("@googleapis/drive"), auth()]);
  return drive({ version: "v3", auth: client });
}

/** Quotes a tab name for A1 notation (handles spaces, diacritics and leading underscores). */
export function tabRange(tab: TabKey, range = "A:Z"): string {
  return a1(tab, range);
}

export async function batchRead(ranges: string[]): Promise<string[][][]> {
  const res = await withRetry(async () => (await sheetsApi()).spreadsheets.values.batchGet({
    spreadsheetId: env.GOOGLE_SHEET_ID,
    ranges,
    valueRenderOption: "FORMATTED_VALUE",
  }));
  return (res.data.valueRanges ?? []).map((vr) => (vr.values as string[][] | undefined) ?? []);
}

export async function readTab(tab: TabKey): Promise<string[][]> {
  const [values] = await batchRead([tabRange(tab)]);
  return values;
}

/** All writes are RAW: user text is never parsed as a formula, number or date. All rows go in one request. */
export async function appendRows(tab: TabKey, rows: Cell[][]): Promise<void> {
  if (rows.length === 0) return;
  await withRetry(async () => (await sheetsApi()).spreadsheets.values.append({
    spreadsheetId: env.GOOGLE_SHEET_ID,
    range: tabRange(tab, "A1"),
    valueInputOption: "RAW",
    insertDataOption: "INSERT_ROWS",
    requestBody: { values: rows },
  }), { retryOn: [429] });
}

export const appendRow = (tab: TabKey, row: Cell[]) => appendRows(tab, [row]);

export async function updateRow(tab: TabKey, rowNumber: number, row: Cell[]): Promise<void> {
  await withRetry(async () => (await sheetsApi()).spreadsheets.values.update({
    spreadsheetId: env.GOOGLE_SHEET_ID,
    range: tabRange(tab, `A${rowNumber}`),
    valueInputOption: "RAW",
    requestBody: { values: [row] },
  }));
}

export async function updateCells(updates: { range: string; value: Cell }[]): Promise<void> {
  if (updates.length === 0) return;
  await withRetry(async () => (await sheetsApi()).spreadsheets.values.batchUpdate({
    spreadsheetId: env.GOOGLE_SHEET_ID,
    requestBody: {
      valueInputOption: "RAW",
      data: updates.map((u) => ({ range: u.range, values: [[u.value]] })),
    },
  }));
}

/** Deletes rows in one request, bottom-up so the remaining row numbers stay valid. */
export async function deleteRows(tab: TabKey, rowNumbers: number[]): Promise<void> {
  if (rowNumbers.length === 0) return;
  const sheetId = await sheetIdOf(tab);
  const rows = [...new Set(rowNumbers)].sort((a, b) => b - a);
  await batchUpdate(rows.map((r) => ({ deleteDimension: { range: { sheetId, dimension: "ROWS", startIndex: r - 1, endIndex: r } } })));
}

export async function batchUpdate(requests: sheets_v4.Schema$Request[]): Promise<sheets_v4.Schema$Response[]> {
  if (requests.length === 0) return [];
  const res = await withRetry(async () => (await sheetsApi()).spreadsheets.batchUpdate({
    spreadsheetId: env.GOOGLE_SHEET_ID,
    requestBody: { requests },
  }), { retryOn: [429] });
  return res.data.replies ?? [];
}

export async function sheetIdOf(tab: TabKey): Promise<number> {
  const res = await withRetry(async () => (await sheetsApi()).spreadsheets.get({
    spreadsheetId: env.GOOGLE_SHEET_ID,
    fields: "sheets.properties(sheetId,title)",
  }));
  const found = res.data.sheets?.find((s) => s.properties?.title === SHEETS[tab]);
  if (found?.properties?.sheetId == null) throw new Error(`Brak zakładki ${SHEETS[tab]} w arkuszu`);
  return found.properties.sheetId;
}
