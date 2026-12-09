import { describe, expect, it } from "vitest";
import { buildSetupRequests, filterViewRequest, SHEET_IDS } from "@/lib/sheets/setup-requests";
import { STATUSES } from "@/lib/sheets/schema";

const opts = {
  existingSheets: [{ title: "Arkusz1", sheetId: 0 }],
  adminEmails: ["a@samorzad.ue.wroc.pl", "b@samorzad.ue.wroc.pl"],
  serviceAccountEmail: "sa@x.iam.gserviceaccount.com",
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- test inspects loosely-typed API request objects
type Req = Record<string, any>;
const reqs = buildSetupRequests(opts) as Req[];
const ofType = (type: string) => reqs.filter((r) => type in r).map((r) => r[type]);

describe("buildSetupRequests", () => {
  it("adds hidden technical tabs", () => {
    const dziennik = ofType("addSheet").find((r) => r.properties.title === "_Dziennik");
    expect(dziennik.properties.hidden).toBe(true);
    const firmy = ofType("addSheet").find((r) => r.properties.title === "Firmy");
    expect(firmy.properties.hidden).toBeFalsy();
  });

  it("adds all ten tabs with fixed sheet ids", () => {
    expect(ofType("addSheet").map((r) => r.properties.sheetId).sort()).toEqual(Object.values(SHEET_IDS).sort());
  });

  it("creates tables for Firmy, Projekty, Kontakty, Osoby and Dostęp", () => {
    expect(ofType("addTable").map((r) => r.table.name).sort()).toEqual(["Dostep", "Firmy", "Kontakty", "Osoby", "Projekty"]);
  });

  it("puts all five statuses into the Kontakty status dropdown", () => {
    const kontakty = ofType("addTable").find((r) => r.table.name === "Kontakty").table;
    const status = kontakty.columnProperties.find((c: Req) => c.columnName === "Status");
    expect(status.columnType).toBe("DROPDOWN");
    expect(status.dataValidationRule.condition.values.map((v: Req) => v.userEnteredValue)).toEqual(
      STATUSES.map((s) => s.value),
    );
  });

  it("colors each status with conditional formatting", () => {
    const rules = ofType("addConditionalFormatRule").filter((r) => r.rule.ranges[0].sheetId === SHEET_IDS.kontakty);
    expect(rules).toHaveLength(5);
  });

  it("restricts Firma and Projekt in Kontakty to existing rows", () => {
    const ranges = ofType("setDataValidation").map((r) => r.rule.condition.values[0].userEnteredValue);
    expect(ranges).toContain("=Firmy!$B$2:$B");
    expect(ranges).toContain("=Projekty!$A$2:$A");
  });

  it("protects Dostęp so only admins and the service account can edit it", () => {
    const dostep = ofType("addProtectedRange").find((r) => r.protectedRange.range.sheetId === SHEET_IDS.dostep);
    expect(dostep.protectedRange.editors.users).toEqual([...opts.adminEmails, opts.serviceAccountEmail]);
    expect(ofType("addProtectedRange")).toHaveLength(5);
  });

  it("creates a filter view for each seed project", () => {
    expect(ofType("addFilterView").map((r) => r.filter.title)).toEqual(["tylko DA26", "tylko JWK26", "tylko TWE26"]);
  });

  it("deletes the default empty sheet after adding the new ones", () => {
    const deleteIndex = reqs.findIndex((r) => "deleteSheet" in r);
    const lastAdd = reqs.map((r) => "addSheet" in r).lastIndexOf(true);
    expect(reqs[deleteIndex].deleteSheet.sheetId).toBe(0);
    expect(deleteIndex).toBeGreaterThan(lastAdd);
  });

  it("refuses to run on a sheet that already has the Firmy tab", () => {
    expect(() =>
      buildSetupRequests({ ...opts, existingSheets: [{ title: "Firmy", sheetId: 5 }] }),
    ).toThrow(/Firmy/);
  });
});

describe("filterViewRequest", () => {
  it("filters Kontakty by project column", () => {
    const r = filterViewRequest("ME27") as Req;
    expect(r.addFilterView.filter.range.sheetId).toBe(SHEET_IDS.kontakty);
    expect(r.addFilterView.filter.filterSpecs[0].filterCriteria.condition.values[0].userEnteredValue).toBe("ME27");
  });
});
