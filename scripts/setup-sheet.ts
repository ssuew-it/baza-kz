/**
 * Turns an EMPTY Google spreadsheet into the Baza KZ structure.
 * Usage: npm run setup-sheet -- --admin zuza@samorzad.ue.wroc.pl,ja@samorzad.ue.wroc.pl
 * Reads GOOGLE_SHEET_ID, GOOGLE_SA_EMAIL, GOOGLE_SA_PRIVATE_KEY from .env.local.
 */
import { existsSync } from "node:fs";
import { sheets } from "@googleapis/sheets";
import { JWT } from "google-auth-library";
import { parseEnv } from "../src/lib/env";
import { GENERAL_PROJECT, HEADERS, SHEETS, type TabKey } from "../src/lib/sheets/schema";
import { buildSetupRequests, SEED_PROJECTS } from "../src/lib/sheets/setup-requests";
import { INSTRUCTION_ROWS } from "../src/lib/sheets/instructions";

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const env = parseEnv(process.env);

  const adminArg = process.argv.indexOf("--admin");
  const adminList = adminArg > -1 ? (process.argv[adminArg + 1] ?? "") : "";
  const adminEmails = adminList.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (adminEmails.length === 0) throw new Error("Podaj co najmniej jednego admina: --admin mail1,mail2");

  const auth = new JWT({
    email: env.GOOGLE_SA_EMAIL,
    key: env.GOOGLE_SA_PRIVATE_KEY,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  const api = sheets({ version: "v4", auth });
  const spreadsheetId = env.GOOGLE_SHEET_ID;

  const meta = await api.spreadsheets.get({ spreadsheetId, fields: "sheets.properties(sheetId,title)" });
  const existingSheets = (meta.data.sheets ?? []).map((s) => ({
    title: s.properties?.title ?? "",
    sheetId: s.properties?.sheetId ?? 0,
  }));

  // Never delete a tab that holds data.
  for (const sheet of existingSheets) {
    const res = await api.spreadsheets.values.get({ spreadsheetId, range: `'${sheet.title}'!A1:Z50` });
    if ((res.data.values ?? []).length > 0) {
      throw new Error(`Zakładka „${sheet.title}” zawiera dane — użyj pustego arkusza.`);
    }
  }

  const requests = buildSetupRequests({ existingSheets, adminEmails, serviceAccountEmail: env.GOOGLE_SA_EMAIL });
  const addSheets = requests.filter((r) => r.addSheet);
  const rest = requests.filter((r) => !r.addSheet);

  console.log(`1/3 Tworzę ${addSheets.length} zakładek…`);
  await api.spreadsheets.batchUpdate({ spreadsheetId, requestBody: { requests: addSheets } });

  console.log("2/3 Wpisuję nagłówki i dane startowe…");
  const range = (tab: keyof typeof SHEETS, a1: string) => `'${SHEETS[tab]}'!${a1}`;
  const headerData = (Object.keys(HEADERS) as TabKey[]).map((tab) => ({
    range: range(tab, "A1"),
    values: [HEADERS[tab].map((c) => c.header)],
  }));
  await api.spreadsheets.values.batchUpdate({
    spreadsheetId,
    requestBody: {
      valueInputOption: "RAW",
      data: [
        ...headerData,
        { range: range("projekty", "A2"), values: [...SEED_PROJECTS.map((p) => [p, "", "2026/27", "", "", false]), [GENERAL_PROJECT.acronym, GENERAL_PROJECT.fullName, "", "", "", false]] },
        { range: range("dostep", "A2"), values: adminEmails.map((m) => [m, "admin", ""]) },
        { range: range("ustawienia", "A2"), values: [["limit_odsloniec", "20"], ["mail_stopka", ""]] },
        { range: range("instrukcja", "A1"), values: INSTRUCTION_ROWS },
      ],
    },
  });

  console.log("3/3 Tabele, listy, kolory, ochrona i widoki filtrów…");
  await api.spreadsheets.batchUpdate({ spreadsheetId, requestBody: { requests: rest } });

  console.log(`Gotowe: https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
