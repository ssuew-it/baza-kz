import { describe, expect, it } from "vitest";
import { nextId } from "@/lib/domain/ids";
import { personKey, personsOf, planPersonWrites, splitContact, toPublicPerson } from "@/lib/domain/persons";
import { proposalToCompanyValues } from "@/lib/domain/proposals";
import { parsePersons, parseProposals } from "@/lib/sheets/parse";
import { GENERAL_PROJECT, HEADERS, type Person } from "@/lib/sheets/schema";
import { validateContact, validatePersons } from "@/lib/validation";
import { fixture as snapshot } from "./fixtures/snapshot";

const header = HEADERS.osoby.map((c) => c.header);
const row = (o: Partial<Record<string, string>>) => HEADERS.osoby.map((c) => o[c.key] ?? "");
const person = (over: Partial<Person>): Person => ({
  rowNumber: 2, id: "", company: "", name: "", role: "", email: "", phone: "", notes: "", updatedAt: "", updatedBy: "", ...over,
});
const fd = (entries: [string, string][]) => {
  const f = new FormData();
  for (const [k, v] of entries) f.append(k, v);
  return f;
};

describe("parsePersons", () => {
  it("reads people and skips rows without a name or company", () => {
    const list = parsePersons([
      header,
      row({ id: "O-0001", company: "Odra Energia", name: "Marta Zielińska", role: "sponsoring", email: "m@odra.pl" }),
      row({ company: "Odra Energia", name: "" }),
      row({ company: "", name: "Ktoś" }),
    ]);
    expect(list.map((p) => [p.id, p.name, p.rowNumber])).toEqual([["O-0001", "Marta Zielińska", 2]]);
  });
});

describe("personsOf", () => {
  it("matches the company by name, ignoring case and spaces", () => {
    const s = { ...snapshot, persons: [person({ company: "odra  energia", name: "A" }), person({ company: "Inna", name: "B" })] };
    expect(personsOf(s, { name: "Odra Energia" }).map((p) => p.name)).toEqual(["A"]);
  });
});

describe("toPublicPerson", () => {
  it("keeps name and role, hides contact details", () => {
    const pub = toPublicPerson(person({ id: "O-0001", name: "Marta", role: "PR", email: "m@x.pl", notes: "prywatny nr" }));
    expect(pub).toEqual({ id: "O-0001", name: "Marta", role: "PR", hasContact: true });
  });
});

describe("validatePersons", () => {
  it("reads repeated fields in order and drops fully empty rows", () => {
    const v = validatePersons(
      fd([
        ["person.id", "O-0001"], ["person.name", "Marta"], ["person.role", "PR"], ["person.email", "m@x.pl"], ["person.phone", ""], ["person.notes", ""],
        ["person.id", ""], ["person.name", ""], ["person.role", ""], ["person.email", ""], ["person.phone", ""], ["person.notes", ""],
      ]),
    );
    expect(v.ok && v.data).toEqual([{ id: "O-0001", name: "Marta", role: "PR", email: "m@x.pl", phone: "", notes: "" }]);
  });
  it("requires a name when other fields are filled and checks the email", () => {
    const v = validatePersons(fd([["person.id", ""], ["person.name", ""], ["person.role", ""], ["person.email", "zly-mail"], ["person.phone", ""], ["person.notes", ""]]));
    expect(v.ok).toBe(false);
    if (!v.ok) expect(Object.keys(v.errors).sort()).toEqual(["person.0.email", "person.0.name"]);
  });
});

describe("planPersonWrites", () => {
  const existing = [
    person({ id: "O-0001", rowNumber: 2, company: "Odra", name: "Marta", email: "m@x.pl" }),
    person({ id: "O-0002", rowNumber: 3, company: "Odra", name: "Jan" }),
  ];
  it("updates changed people, appends new ones and deletes removed ones", () => {
    const plan = planPersonWrites(existing, [
      { id: "O-0001", name: "Marta Zielińska", role: "", email: "m@x.pl", phone: "", notes: "" },
      { id: "", name: "Ola", role: "PR", email: "", phone: "", notes: "" },
    ], ["O-0001", "O-0002"]);
    expect(plan.updates).toEqual([{ id: "O-0001", values: { name: "Marta Zielińska", role: "", email: "m@x.pl", phone: "", notes: "" } }]);
    expect(plan.appends.map((p) => p.name)).toEqual(["Ola"]);
    expect(plan.deletes.map((p) => p.id)).toEqual(["O-0002"]);
  });
  it("skips unchanged people", () => {
    const plan = planPersonWrites(existing, [
      { id: "O-0001", name: "Marta", role: "", email: "m@x.pl", phone: "", notes: "" },
      { id: "O-0002", name: "Jan", role: "", email: "", phone: "", notes: "" },
    ], ["O-0001", "O-0002"]);
    expect(plan).toEqual({ updates: [], appends: [], deletes: [] });
  });
  it("never deletes people the form did not show", () => {
    const marta = { id: "O-0001", name: "Marta", role: "", email: "m@x.pl", phone: "", notes: "" };
    expect(planPersonWrites(existing, [marta], ["O-0001"]).deletes).toEqual([]); // Jan was added meanwhile
    expect(planPersonWrites(existing, [], []).deletes).toEqual([]); // form opened without any people
  });
  it("keys rows without an ID by row and name, so a moved row is not mistaken for another person", () => {
    expect(personKey(person({ rowNumber: 5, name: "Jan" }))).not.toBe(personKey(person({ rowNumber: 5, name: "Ola" })));
    expect(personKey(person({ rowNumber: 5, name: "Jan" })).length).toBeLessThanOrEqual(20);
  });
  it("treats an unknown id as a new person", () => {
    expect(planPersonWrites([], [{ id: "O-0009", name: "X", role: "", email: "", phone: "", notes: "" }], []).appends).toHaveLength(1);
  });
});

describe("splitContact", () => {
  it("pulls an email and a phone out of free text", () => {
    expect(splitContact("jan@odra.pl, tel. 600 100 200")).toEqual({ email: "jan@odra.pl", phone: "600 100 200", rest: "" });
    expect(splitContact("przez Instagram @kawiarnia")).toEqual({ email: "", phone: "", rest: "przez Instagram @kawiarnia" });
  });
});

describe("proposal → company form", () => {
  it("turns the proposal contact into the first person", () => {
    const [p] = parseProposals([
      HEADERS.zgloszenia.map((c) => c.header),
      HEADERS.zgloszenia.map((c) => ({ id: "Z-0001", company: "Odra", contactPerson: "Jan Nowak", contact: "jan@odra.pl", author: "a@x" })[c.key as "id"] ?? ""),
    ]);
    const v = proposalToCompanyValues(p);
    expect(v.persons).toEqual([{ id: "", name: "Jan Nowak", role: "", email: "jan@odra.pl", phone: "", notes: "" }]);
    expect(v.company.name).toBe("Odra");
  });
});

describe("general project", () => {
  it("accepts Samorząd as a project even when the sheet has no such row", () => {
    const company = snapshot.companies.find((c) => !c.archived)!;
    const v = validateContact(fd([["company", company.name], ["project", GENERAL_PROJECT.acronym]]), snapshot);
    expect(v.ok && v.data.project).toBe("Samorząd");
  });
  it("numbers people with the O prefix", () => {
    expect(nextId("O", ["O-0004"])).toBe("O-0005");
  });
});
