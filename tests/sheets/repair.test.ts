import { describe, expect, it } from "vitest";
import { DROPDOWNS, dropdownRequest, invalidCells } from "@/lib/sheets/repair-requests";

const values = {
  dostep: [["Uwagi", "Mail", "Rola"], ["", "a@x", "edytor"], ["", "b@x", "edytr"]],
  firmy: [["ID", "Nazwa"], ["F-0001", "Odra"]],
  kontakty: [["ID", "Firma"], ["K-0001", "Odra"], ["K-0002", "Odrra"]],
};
const role = DROPDOWNS.find((d) => d.key === "role")!;
const company = DROPDOWNS.find((d) => d.tab === "kontakty" && d.key === "company")!;

describe("dropdowns", () => {
  it("finds the column by header, also after columns were moved", () => {
    expect(dropdownRequest(role, values, 7).setDataValidation?.range).toMatchObject({ sheetId: 7, startRowIndex: 1, startColumnIndex: 2, endColumnIndex: 3 });
    expect(dropdownRequest(company, values, 7).setDataValidation?.rule?.condition?.values?.[0].userEnteredValue).toBe("='Firmy'!$B$2:$B");
  });
  it("lists existing typos", () => {
    expect(invalidCells(role, values)).toEqual([{ row: 3, value: "edytr" }]);
    expect(invalidCells(company, values)).toEqual([{ row: 3, value: "Odrra" }]);
  });
});
