import { beforeEach, describe, expect, it, vi } from "vitest";

const appendRow = vi.fn();
vi.mock("@/lib/sheets/client", () => ({ appendRow, readTab: vi.fn() }));

beforeEach(() => vi.resetAllMocks());

describe("log", () => {
  it("does not turn a saved change into an error when the entry cannot be written", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    appendRow.mockRejectedValue(new Error("429"));
    const { appendLog, logSaved } = await import("@/lib/log");
    await expect(logSaved("a@x", "zapis_kontaktu", "K-0001")).resolves.toBeUndefined();
    await expect(appendLog("a@x", "odsloniecie_kontaktu", "F-0001")).rejects.toThrow(); // a reveal must be logged
  });
});
