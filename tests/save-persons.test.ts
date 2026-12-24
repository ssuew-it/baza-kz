import { beforeEach, describe, expect, it, vi } from "vitest";
import { HEADERS } from "@/lib/sheets/schema";

const client = { appendRows: vi.fn(), deleteRows: vi.fn(), readTab: vi.fn(), updateCells: vi.fn() };
vi.mock("@/lib/sheets/client", () => client);

const row = (o: Record<string, string>) => HEADERS.osoby.map((c) => o[c.key] ?? "");
const person = (name: string) => ({ id: "", name, role: "", email: "", phone: "", notes: "" });
const user = { email: "a@x", name: "A", role: "edytor" as const };

beforeEach(() => vi.resetAllMocks());

describe("savePersons", () => {
  it("writes any number of people with one request per kind of change", async () => {
    client.readTab.mockResolvedValue([
      HEADERS.osoby.map((c) => c.header),
      row({ id: "O-0001", company: "Odra", name: "Marta" }),
      row({ id: "O-0002", company: "Odra", name: "Jan" }),
    ]);
    const { savePersons } = await import("@/lib/persons");
    await savePersons("Odra", ["Ola", "Ewa", "Iga"].map(person), ["O-0001", "O-0002"], user);

    expect(client.readTab).toHaveBeenCalledTimes(1);
    expect(client.appendRows).toHaveBeenCalledTimes(1);
    const idColumn = HEADERS.osoby.findIndex((c) => c.key === "id");
    expect(client.appendRows.mock.calls[0][1].map((r: string[]) => r[idColumn])).toEqual(["O-0003", "O-0004", "O-0005"]);
    expect(client.deleteRows).toHaveBeenCalledExactlyOnceWith("osoby", [2, 3]);
  });
});
