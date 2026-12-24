import { describe, expect, it } from "vitest";
import { nextId } from "@/lib/domain/ids";
import { pendingProposals, proposalToCompanyValues } from "@/lib/domain/proposals";
import { pushKindsFor } from "@/lib/push/kinds";
import { selectRecipients } from "@/lib/push/notify";
import { parseProposals } from "@/lib/sheets/parse";
import { HEADERS, type PushEntry } from "@/lib/sheets/schema";
import { buildSetupRequests, proposalsTabRequests, SHEET_IDS } from "@/lib/sheets/setup-requests";
import { validateProposal } from "@/lib/validation";

const header = HEADERS.zgloszenia.map((c) => c.header);
const row = (o: Partial<Record<string, string>>) => HEADERS.zgloszenia.map((c) => o[c.key] ?? "");

const fd = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};

describe("Z ids", () => {
  it("numbers proposals with the Z prefix", () => {
    expect(nextId("Z", ["Z-0002", "F-0009"])).toBe("Z-0003");
  });
});

describe("parseProposals", () => {
  it("reads rows, normalizes unknown status to nowe and skips rows without company", () => {
    const list = parseProposals([
      header,
      row({ id: "Z-0001", company: "Odra Energia", author: "ala@samorzad.ue.wroc.pl", status: "przyjęte" }),
      row({ id: "Z-0002", company: "Kawiarnia Pod Zegarem", status: "" }),
      row({ id: "Z-0003", company: "" }),
    ]);
    expect(list.map((p) => [p.id, p.status, p.rowNumber])).toEqual([
      ["Z-0001", "przyjęte", 2],
      ["Z-0002", "nowe", 3],
    ]);
  });
});

describe("pendingProposals", () => {
  it("keeps only new ones, oldest first", () => {
    const list = parseProposals([
      header,
      row({ id: "Z-0002", company: "B", time: "2026-12-09T10:00:00Z" }),
      row({ id: "Z-0001", company: "A", time: "2026-12-08T10:00:00Z" }),
      row({ id: "Z-0003", company: "C", status: "odrzucone" }),
    ]);
    expect(pendingProposals(list).map((p) => p.id)).toEqual(["Z-0001", "Z-0002"]);
  });
});

describe("validateProposal", () => {
  it("requires a company name", () => {
    const v = validateProposal(fd({ company: "  " }));
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.errors.company).toBeTruthy();
  });
  it("trims and caps fields", () => {
    const v = validateProposal(fd({ company: " Odra Energia ", note: "x".repeat(3000) }));
    expect(v.ok && v.data.company).toBe("Odra Energia");
    expect(v.ok && v.data.note.length).toBe(1000);
  });
});

describe("proposalToCompanyValues", () => {
  it("prefills the company form and keeps who proposed it in the notes", () => {
    const [p] = parseProposals([
      header,
      row({ id: "Z-0004", company: "Odra Energia", industry: "energetyka", contactPerson: "Jan Nowak", contact: "jan@odra.pl", project: "DA26", note: "Znam ich z targów", author: "ala@samorzad.ue.wroc.pl" }),
    ]);
    const v = proposalToCompanyValues(p);
    expect(v.company).toMatchObject({ name: "Odra Energia", industry: "energetyka", longTerm: false, learners: [] });
    expect(v.persons[0]).toMatchObject({ name: "Jan Nowak", email: "jan@odra.pl" });
    expect(v.company.notes).toBe("Zgłoszenie Z-0004 od ala@samorzad.ue.wroc.pl (projekt DA26): Znam ich z targów");
  });
});

describe("push for proposals", () => {
  it("offers the proposal notification only to editors and admins", () => {
    expect(pushKindsFor("przegladajacy").map((k) => k.kind)).toEqual(["nowy_partner"]);
    expect(pushKindsFor("edytor").map((k) => k.kind)).toEqual(["nowy_partner", "nowe_zgloszenie"]);
  });
  it("sends only to allowed emails when a filter is given", () => {
    const sub = (email: string): PushEntry => ({ rowNumber: 2, email, subscription: { endpoint: email, keys: { p256dh: "k", auth: "a" } }, kinds: ["nowe_zgloszenie"], createdAt: "" });
    const out = selectRecipients([sub("a@x"), sub("B@x")], "nowe_zgloszenie", { onlyEmails: new Set(["b@x"]) });
    expect(out.map((e) => e.email)).toEqual(["B@x"]);
  });
});

describe("_Zgloszenia tab", () => {
  const opts = { existingSheets: [{ title: "Arkusz1", sheetId: 0 }], adminEmails: ["a@samorzad.ue.wroc.pl"], serviceAccountEmail: "sa@x" };
  it("is created hidden and protected by the full setup", () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- loosely typed API objects
    const reqs = buildSetupRequests(opts) as any[];
    const add = reqs.find((r) => r.addSheet?.properties.title === "_Zgloszenia");
    expect(add.addSheet.properties).toMatchObject({ sheetId: SHEET_IDS.zgloszenia, hidden: true });
    expect(reqs.some((r) => r.addProtectedRange?.protectedRange.range.sheetId === SHEET_IDS.zgloszenia)).toBe(true);
  });
  it("can be added alone to an existing spreadsheet", () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- loosely typed API objects
    const reqs = proposalsTabRequests({ index: 9, adminEmails: ["a@x"], serviceAccountEmail: "sa@x" }) as any[];
    expect(reqs.map((r) => Object.keys(r)[0])).toEqual(["addSheet", "addProtectedRange", "setDataValidation"]);
    expect(reqs[2].setDataValidation.rule.condition.values.map((v: { userEnteredValue: string }) => v.userEnteredValue)).toEqual(["nowe", "przyjęte", "odrzucone"]);
  });
});
