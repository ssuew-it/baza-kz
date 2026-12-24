/**
 * Restores what the live sheet is missing. Cell contents are never changed. Safe to re-run.
 * Usage:
 *   npm run repair-sheet               dropdowns (role, status, company, project…)
 *   npm run repair-sheet -- --dry      only shows what would change
 *   npm run repair-sheet -- --protect  also locks Dostęp and the technical tabs for everyone but admins
 *                                      (works regardless of who can edit the file or its folder)
 */
import { existsSync } from "node:fs";
import { sheets } from "@googleapis/sheets";
import { JWT } from "google-auth-library";
import { parseEnv } from "../src/lib/env";
import { parseAccess } from "../src/lib/sheets/parse";
import { DROPDOWNS, dropdownRequest, invalidCells, PROTECTED_TABS } from "../src/lib/sheets/repair-requests";
import { SHEETS, type TabKey } from "../src/lib/sheets/schema";

const TABS = ["dostep", "firmy", "projekty", "kontakty", "osoby"] as const satisfies readonly TabKey[];

async function main() {
  const dry = process.argv.includes("--dry");
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const env = parseEnv(process.env);
  const auth = new JWT({ email: env.GOOGLE_SA_EMAIL, key: env.GOOGLE_SA_PRIVATE_KEY, scopes: ["https://www.googleapis.com/auth/spreadsheets"] });
  const api = sheets({ version: "v4", auth });
  const spreadsheetId = env.GOOGLE_SHEET_ID;

  const [meta, read] = await Promise.all([
    api.spreadsheets.get({ spreadsheetId, fields: "sheets(properties(sheetId,title),protectedRanges(range))" }),
    api.spreadsheets.values.batchGet({ spreadsheetId, ranges: TABS.map((t) => `'${SHEETS[t]}'!A:Z`) }),
  ]);
  const values = Object.fromEntries(TABS.map((t, i) => [t, (read.data.valueRanges?.[i].values ?? []) as string[][]])) as Record<(typeof TABS)[number], string[][]>;
  const tabOf = (tab: TabKey) => {
    const found = meta.data.sheets?.find((s) => s.properties?.title === SHEETS[tab]);
    if (found?.properties?.sheetId == null) throw new Error(`Brak zakładki ${SHEETS[tab]}`);
    return { sheetId: found.properties.sheetId, isProtected: (found.protectedRanges ?? []).length > 0 };
  };

  const requests = DROPDOWNS.map((d) => dropdownRequest(d, values, tabOf(d.tab).sheetId));
  for (const d of DROPDOWNS) {
    const wrong = invalidCells(d, values);
    console.log(`Lista: ${SHEETS[d.tab]} / ${d.key}${wrong.length ? `. Do poprawy ręcznie, wiersze: ${wrong.map((w) => w.row).join(", ")}` : ""}`);
  }

  if (process.argv.includes("--protect")) {
    const admins = parseAccess(values.dostep).filter((a) => a.role === "admin").map((a) => a.email);
    if (admins.length === 0) throw new Error("W zakładce Dostęp nie ma żadnego admina.");
    for (const tab of PROTECTED_TABS) {
      const { sheetId, isProtected } = tabOf(tab);
      console.log(`Ochrona: ${SHEETS[tab]}${isProtected ? " (już jest)" : ""}`);
      if (isProtected) continue;
      requests.push({
        addProtectedRange: {
          protectedRange: { range: { sheetId }, description: `${SHEETS[tab]}: edycja tylko dla adminów`, warningOnly: false, editors: { users: [...admins, env.GOOGLE_SA_EMAIL] } },
        },
      });
    }
  }

  if (dry) return console.log("Tryb podglądu: nic nie zmieniono.");
  await api.spreadsheets.batchUpdate({ spreadsheetId, requestBody: { requests } });
  console.log("Gotowe.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
