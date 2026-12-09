/**
 * Rewrites the „Instrukcja” tab with the current INSTRUCTION_ROWS (texts only; formatting stays).
 * Usage: npm run update-instructions
 */
import { existsSync } from "node:fs";
import { sheets } from "@googleapis/sheets";
import { JWT } from "google-auth-library";
import { parseEnv } from "../src/lib/env";
import { INSTRUCTION_ROWS } from "../src/lib/sheets/instructions";
import { SHEETS } from "../src/lib/sheets/schema";

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const env = parseEnv(process.env);
  const auth = new JWT({ email: env.GOOGLE_SA_EMAIL, key: env.GOOGLE_SA_PRIVATE_KEY, scopes: ["https://www.googleapis.com/auth/spreadsheets"] });
  const api = sheets({ version: "v4", auth });
  const range = `'${SHEETS.instrukcja}'!A1:B60`;
  await api.spreadsheets.values.clear({ spreadsheetId: env.GOOGLE_SHEET_ID, range });
  await api.spreadsheets.values.update({
    spreadsheetId: env.GOOGLE_SHEET_ID,
    range: `'${SHEETS.instrukcja}'!A1`,
    valueInputOption: "RAW",
    requestBody: { values: INSTRUCTION_ROWS },
  });
  console.log(`Zaktualizowano zakładkę ${SHEETS.instrukcja} (${INSTRUCTION_ROWS.length} wierszy).`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
