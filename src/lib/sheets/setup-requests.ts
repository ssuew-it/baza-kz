import type { sheets_v4 } from "@googleapis/sheets";
import { COOPERATION_TYPES, HEADERS, PROPOSAL_STATUSES, SHEETS, STATUSES, type TabKey } from "./schema";

type Request = sheets_v4.Schema$Request;

/** Fixed sheet ids so later requests (and the app) can reference tabs without a lookup. */
export const SHEET_IDS = {
  firmy: 101,
  projekty: 102,
  kontakty: 103,
  dostep: 104,
  instrukcja: 105,
  dziennik: 106,
  push: 107,
  ustawienia: 108,
  zgloszenia: 109,
  osoby: 110,
} as const satisfies Record<keyof typeof SHEETS, number>;

export const SEED_PROJECTS = ["DA26", "JWK26", "TWE26"] as const;

const TABLE_ROWS = 500;
const HIDDEN: (keyof typeof SHEETS)[] = ["dziennik", "push", "ustawienia", "zgloszenia"];
const PROTECTED: (keyof typeof SHEETS)[] = ["dostep", "dziennik", "push", "ustawienia", "zgloszenia"];
const TABLE_NAMES: Partial<Record<TabKey, string>> = {
  firmy: "Firmy",
  projekty: "Projekty",
  kontakty: "Kontakty",
  osoby: "Osoby",
  dostep: "Dostep",
};

export function hexToColor(hex: string): sheets_v4.Schema$Color {
  const n = Number.parseInt(hex.replace("#", ""), 16);
  return { red: ((n >> 16) & 255) / 255, green: ((n >> 8) & 255) / 255, blue: (n & 255) / 255 };
}

const HEADER_COLOR = hexToColor("#1F2A44");
const BAND_COLOR = hexToColor("#F4F6FA");

const colIndex = (tab: TabKey, key: string) => HEADERS[tab].findIndex((c) => c.key === key);

const dropdown = (values: readonly string[]) => ({
  columnType: "DROPDOWN",
  dataValidationRule: {
    condition: { type: "ONE_OF_LIST", values: values.map((v) => ({ userEnteredValue: v })) },
  },
});

const COLUMN_TYPES: Partial<Record<TabKey, Record<string, sheets_v4.Schema$TableColumnProperties>>> = {
  firmy: { longTerm: { columnType: "BOOLEAN" }, archived: { columnType: "BOOLEAN" } },
  projekty: { archived: { columnType: "BOOLEAN" } },
  kontakty: {
    status: dropdown(STATUSES.map((s) => s.value)),
    cooperationType: dropdown(COOPERATION_TYPES),
  },
  dostep: { role: dropdown(["edytor", "admin", "zablokowany"]) },
};

export function tableRequest(tab: TabKey): Request {
  return {
    addTable: {
      table: {
        name: TABLE_NAMES[tab],
        range: {
          sheetId: SHEET_IDS[tab],
          startRowIndex: 0,
          endRowIndex: TABLE_ROWS,
          startColumnIndex: 0,
          endColumnIndex: HEADERS[tab].length,
        },
        rowsProperties: {
          headerColorStyle: { rgbColor: HEADER_COLOR },
          firstBandColorStyle: { rgbColor: { red: 1, green: 1, blue: 1 } },
          secondBandColorStyle: { rgbColor: BAND_COLOR },
        },
        columnProperties: HEADERS[tab].map((c, i) => ({
          columnIndex: i,
          columnName: c.header,
          columnType: "TEXT",
          ...COLUMN_TYPES[tab]?.[c.key],
        })),
      },
    },
  };
}

export function rangeValidation(tab: TabKey, key: string, formula: string): Request {
  const col = colIndex(tab, key);
  return {
    setDataValidation: {
      range: { sheetId: SHEET_IDS[tab], startRowIndex: 1, startColumnIndex: col, endColumnIndex: col + 1 },
      rule: {
        condition: { type: "ONE_OF_RANGE", values: [{ userEnteredValue: formula }] },
        showCustomUi: true,
        strict: true,
        inputMessage: "Wybierz z listy. Nowa firma/projekt? Dodaj ją najpierw w odpowiedniej zakładce.",
      },
    },
  };
}

export function filterViewRequest(acronym: string): Request {
  return {
    addFilterView: {
      filter: {
        title: `tylko ${acronym}`,
        range: { sheetId: SHEET_IDS.kontakty },
        filterSpecs: [
          {
            columnIndex: colIndex("kontakty", "project"),
            filterCriteria: { condition: { type: "TEXT_EQ", values: [{ userEnteredValue: acronym }] } },
          },
        ],
      },
    },
  };
}

export function addSheetRequest(tab: keyof typeof SHEETS, index: number): Request {
  const columns = tab === "instrukcja" ? 2 : HEADERS[tab].length;
  return {
    addSheet: {
      properties: {
        sheetId: SHEET_IDS[tab],
        title: SHEETS[tab],
        index,
        hidden: HIDDEN.includes(tab) || undefined,
        gridProperties: { rowCount: TABLE_ROWS, columnCount: columns, frozenRowCount: tab === "instrukcja" ? 0 : 1 },
      },
    },
  };
}

function protectRequest(tab: keyof typeof SHEETS, editors: string[]): Request {
  return {
    addProtectedRange: {
      protectedRange: {
        range: { sheetId: SHEET_IDS[tab] },
        description: `${SHEETS[tab]}: edycja tylko dla adminów`,
        warningOnly: false,
        editors: { users: editors },
      },
    },
  };
}

function proposalStatusValidation(): Request {
  const col = colIndex("zgloszenia", "status");
  return {
    setDataValidation: {
      range: { sheetId: SHEET_IDS.zgloszenia, startRowIndex: 1, startColumnIndex: col, endColumnIndex: col + 1 },
      rule: {
        condition: { type: "ONE_OF_LIST", values: PROPOSAL_STATUSES.map((v) => ({ userEnteredValue: v })) },
        showCustomUi: true,
        strict: true,
      },
    },
  };
}

/** Adds only the _Zgloszenia tab to a spreadsheet set up before proposals existed. Headers are written separately. */
export function proposalsTabRequests(opts: { index: number; adminEmails: string[]; serviceAccountEmail: string }): Request[] {
  return [
    addSheetRequest("zgloszenia", opts.index),
    protectRequest("zgloszenia", [...opts.adminEmails, opts.serviceAccountEmail]),
    proposalStatusValidation(),
  ];
}

export type SetupOptions = {
  existingSheets: { title: string; sheetId: number }[];
  adminEmails: string[];
  serviceAccountEmail: string;
};

/** Builds the batchUpdate that turns an empty spreadsheet into the Baza KZ structure. */
export function buildSetupRequests(opts: SetupOptions): Request[] {
  const ours = new Set<string>(Object.values(SHEETS));
  const clash = opts.existingSheets.find((s) => ours.has(s.title));
  if (clash) {
    throw new Error(`Arkusz ma już zakładkę „${clash.title}”. Skrypt działa tylko na pustym arkuszu.`);
  }

  const requests: Request[] = [];
  const tabs = Object.keys(SHEETS) as (keyof typeof SHEETS)[];

  tabs.forEach((tab, index) => requests.push(addSheetRequest(tab, index)));

  for (const tab of ["firmy", "projekty", "kontakty", "osoby", "dostep"] as const) requests.push(tableRequest(tab));
  requests.push(rangeValidation("osoby", "company", "=Firmy!$B$2:$B"));

  requests.push(rangeValidation("kontakty", "company", "=Firmy!$B$2:$B"));
  requests.push(rangeValidation("kontakty", "project", "=Projekty!$A$2:$A"));

  const statusCol = colIndex("kontakty", "status");
  STATUSES.forEach((status, index) => {
    requests.push({
      addConditionalFormatRule: {
        index,
        rule: {
          ranges: [
            { sheetId: SHEET_IDS.kontakty, startRowIndex: 1, startColumnIndex: statusCol, endColumnIndex: statusCol + 1 },
          ],
          booleanRule: {
            condition: { type: "TEXT_EQ", values: [{ userEnteredValue: status.value }] },
            format: {
              backgroundColor: hexToColor(status.color),
              textFormat: { bold: true, foregroundColor: status.value === "BARDZO nie zainteresowany" ? hexToColor("#FFFFFF") : undefined },
            },
          },
        },
      },
    });
  });

  const dateCol = colIndex("kontakty", "date");
  requests.push({
    repeatCell: {
      range: { sheetId: SHEET_IDS.kontakty, startRowIndex: 1, startColumnIndex: dateCol, endColumnIndex: dateCol + 1 },
      cell: { userEnteredFormat: { numberFormat: { type: "DATE", pattern: "yyyy-mm-dd" } } },
      fields: "userEnteredFormat.numberFormat",
    },
  });

  for (const tab of PROTECTED) requests.push(protectRequest(tab, [...opts.adminEmails, opts.serviceAccountEmail]));
  requests.push(proposalStatusValidation());

  for (const acronym of SEED_PROJECTS) requests.push(filterViewRequest(acronym));

  for (const sheet of opts.existingSheets) requests.push({ deleteSheet: { sheetId: sheet.sheetId } });

  return requests;
}
