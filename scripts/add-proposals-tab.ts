/**
 * Adds the hidden, protected _Zgloszenia tab to a spreadsheet created before proposals existed.
 * Usage: npm run add-proposals-tab
 * Admins (who may edit the tab by hand) are read from the Dostęp tab. Safe to re-run: stops if the tab exists.
 */
import { existsSync } from "node:fs";
import { sheets } from "@googleapis/sheets";
import { JWT } from "google-auth-library";
import { parseEnv } from "../src/lib/env";
import { parseAccess } from "../src/lib/sheets/parse";
import { HEADERS, SHEETS } from "../src/lib/sheets/schema";
import { proposalsTabRequests } from "../src/lib/sheets/setup-requests";

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const env = parseEnv(process.env);
  const auth = new JWT({ email: env.GOOGLE_SA_EMAIL, key: env.GOOGLE_SA_PRIVATE_KEY, scopes: ["https://www.googleapis.com/auth/spreadsheets"] });
  const api = sheets({ version: "v4", auth });
  const spreadsheetId = env.GOOGLE_SHEET_ID;

  const meta = await api.spreadsheets.get({ spreadsheetId, fields: "sheets.properties(title)" });
  const titles = (meta.data.sheets ?? []).map((s) => s.properties?.title ?? "");
  if (titles.includes(SHEETS.zgloszenia)) {
    console.log(`Zakładka ${SHEETS.zgloszenia} już istnieje — nic do zrobienia.`);
    return;
  }

  const access = await api.spreadsheets.values.get({ spreadsheetId, range: `'${SHEETS.dostep}'!A:C` });
  const adminEmails = parseAccess((access.data.values ?? []) as string[][]).filter((a) => a.role === "admin").map((a) => a.email);
  if (adminEmails.length === 0) throw new Error("W zakładce Dostęp nie ma żadnego admina.");

  console.log(`Dodaję ${SHEETS.zgloszenia} (edycja ręczna: ${adminEmails.join(", ")})…`);
  await api.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: { requests: proposalsTabRequests({ index: titles.length, adminEmails, serviceAccountEmail: env.GOOGLE_SA_EMAIL }) },
  });
  await api.spreadsheets.values.update({
    spreadsheetId,
    range: `'${SHEETS.zgloszenia}'!A1`,
    valueInputOption: "RAW",
    requestBody: { values: [HEADERS.zgloszenia.map((c) => c.header)] },
  });
  console.log("Gotowe.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
