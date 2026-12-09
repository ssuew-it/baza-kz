/**
 * Brings a spreadsheet created before round 3 up to date. Safe to re-run: every step checks first.
 *  1. Adds the „Osoby” tab (plain, bold header).
 *  2. Moves each company's „Osoba kontaktowa” (with the Mail/Telefon typed next to it) into „Osoby”,
 *     then removes the „Osoba kontaktowa” column from „Firmy”.
 *  3. Adds the „Samorząd” pseudo-project to „Projekty”.
 * Usage: npm run upgrade-sheet
 */
import { existsSync } from "node:fs";
import { sheets } from "@googleapis/sheets";
import { JWT } from "google-auth-library";
import { parseEnv } from "../src/lib/env";
import { toRow } from "../src/lib/domain/rows";
import { GENERAL_PROJECT, HEADERS, SHEETS } from "../src/lib/sheets/schema";
import { addSheetRequest, SHEET_IDS } from "../src/lib/sheets/setup-requests";

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const env = parseEnv(process.env);
  const auth = new JWT({ email: env.GOOGLE_SA_EMAIL, key: env.GOOGLE_SA_PRIVATE_KEY, scopes: ["https://www.googleapis.com/auth/spreadsheets"] });
  const api = sheets({ version: "v4", auth });
  const spreadsheetId = env.GOOGLE_SHEET_ID;
  const q = (s: string) => `'${s}'`;

  const meta = await api.spreadsheets.get({ spreadsheetId, fields: "sheets.properties(sheetId,title,index)" });
  const tabs = (meta.data.sheets ?? []).map((s) => s.properties!);
  const tabOf = (title: string) => tabs.find((t) => t.title === title);

  // 1. Osoby tab
  // Plain tab, no Sheets „table”: values.append writes after a table's last (empty) row, i.e. below row 500.
  if (!tabOf(SHEETS.osoby)) {
    const after = tabOf(SHEETS.kontakty)?.index ?? tabs.length - 1;
    await api.spreadsheets.batchUpdate({ spreadsheetId, requestBody: { requests: [addSheetRequest("osoby", after + 1)] } });
    await api.spreadsheets.values.update({
      spreadsheetId,
      range: `${q(SHEETS.osoby)}!A1`,
      valueInputOption: "RAW",
      requestBody: { values: [HEADERS.osoby.map((c) => c.header)] },
    });
    await api.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [
          {
            repeatCell: {
              range: { sheetId: SHEET_IDS.osoby, startRowIndex: 0, endRowIndex: 1 },
              cell: { userEnteredFormat: { textFormat: { bold: true } } },
              fields: "userEnteredFormat.textFormat.bold",
            },
          },
        ],
      },
    });
    console.log("1/3 Dodano zakładkę Osoby.");
  } else console.log("1/3 Zakładka Osoby już jest.");

  // 2. Move „Osoba kontaktowa” into Osoby
  const firmy = ((await api.spreadsheets.values.get({ spreadsheetId, range: `${q(SHEETS.firmy)}!A:Z` })).data.values ?? []) as string[][];
  const header = firmy[0] ?? [];
  const col = (name: string) => header.findIndex((h) => String(h).trim() === name);
  const personCol = col("Osoba kontaktowa");
  if (personCol >= 0) {
    const [nameCol, mailCol, phoneCol] = [col("Nazwa"), col("Mail"), col("Telefon")];
    const osoby = ((await api.spreadsheets.values.get({ spreadsheetId, range: `${q(SHEETS.osoby)}!A:Z` })).data.values ?? []) as string[][];
    let n = osoby.length; // existing rows incl. header → next id number
    const rows: (string | boolean)[][] = [];
    const clears: string[] = [];
    firmy.slice(1).forEach((r, i) => {
      const person = String(r[personCol] ?? "").trim();
      if (!person || !r[nameCol]) return;
      const [name, ...role] = person.split(/,\s*/);
      const email = mailCol >= 0 ? String(r[mailCol] ?? "").trim() : "";
      const phone = phoneCol >= 0 ? String(r[phoneCol] ?? "").trim() : "";
      const id = `O-${String(n++).padStart(4, "0")}`;
      rows.push(toRow("osoby", { id, company: r[nameCol], name, role: role.join(", "), email, phone, notes: "", updatedAt: new Date().toISOString(), updatedBy: "migracja" }, osoby[0] ?? HEADERS.osoby.map((c) => c.header)));
      console.log(`   ${r[nameCol]}: ${name}${email ? ` · ${email}` : ""}${phone ? ` · ${phone}` : ""}`);
      const row = i + 2;
      const letter = (c: number) => String.fromCharCode(65 + c);
      if (email) clears.push(`${q(SHEETS.firmy)}!${letter(mailCol)}${row}`);
      if (phone) clears.push(`${q(SHEETS.firmy)}!${letter(phoneCol)}${row}`);
    });
    if (rows.length) {
      await api.spreadsheets.values.append({ spreadsheetId, range: `${q(SHEETS.osoby)}!A1`, valueInputOption: "RAW", insertDataOption: "INSERT_ROWS", requestBody: { values: rows } });
      if (clears.length) await api.spreadsheets.values.batchClear({ spreadsheetId, requestBody: { ranges: clears } });
    }
    const firmyId = tabOf(SHEETS.firmy)?.sheetId ?? SHEET_IDS.firmy;
    await api.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: { requests: [{ deleteDimension: { range: { sheetId: firmyId, dimension: "COLUMNS", startIndex: personCol, endIndex: personCol + 1 } } }] },
    });
    console.log(`2/3 Przeniesiono ${rows.length} osób do zakładki Osoby i usunięto kolumnę „Osoba kontaktowa”.`);
  } else console.log("2/3 Kolumny „Osoba kontaktowa” już nie ma.");

  // 3. Samorząd pseudo-project
  const projekty = ((await api.spreadsheets.values.get({ spreadsheetId, range: `${q(SHEETS.projekty)}!A:A` })).data.values ?? []) as string[][];
  if (!projekty.some((r) => String(r[0] ?? "").trim() === GENERAL_PROJECT.acronym)) {
    const pHeader = ((await api.spreadsheets.values.get({ spreadsheetId, range: `${q(SHEETS.projekty)}!1:1` })).data.values ?? [[]])[0] as string[];
    await api.spreadsheets.values.append({
      spreadsheetId,
      range: `${q(SHEETS.projekty)}!A1`,
      valueInputOption: "RAW",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values: [toRow("projekty", { acronym: GENERAL_PROJECT.acronym, fullName: GENERAL_PROJECT.fullName, archived: false }, pHeader)] },
    });
    console.log("3/3 Dodano projekt „Samorząd”.");
  } else console.log("3/3 Projekt „Samorząd” już jest.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
