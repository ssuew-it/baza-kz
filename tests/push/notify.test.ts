import { describe, expect, it, vi } from "vitest";
import { notifyWith, selectRecipients, type PushStore } from "@/lib/push/notify";
import type { PushEntry } from "@/lib/sheets/schema";

const sub = (email: string, kinds: string[], endpoint = `https://push.example/${email}`): PushEntry => ({
  rowNumber: 2,
  email,
  subscription: { endpoint, keys: { p256dh: "k", auth: "a" } },
  kinds,
  createdAt: "",
});

const entries = [
  sub("ania@samorzad.ue.wroc.pl", ["nowy_partner"]),
  sub("jan@samorzad.ue.wroc.pl", []),
  sub("ola@samorzad.ue.wroc.pl", ["nowy_partner"]),
];

describe("selectRecipients", () => {
  it("returns only subscriptions that opted into the kind", () => {
    expect(selectRecipients(entries, "nowy_partner").map((e) => e.email)).toEqual([
      "ania@samorzad.ue.wroc.pl",
      "ola@samorzad.ue.wroc.pl",
    ]);
  });
  it("skips the author, case-insensitively", () => {
    expect(selectRecipients(entries, "nowy_partner", { excludeEmail: "ANIA@samorzad.ue.wroc.pl" }).map((e) => e.email)).toEqual([
      "ola@samorzad.ue.wroc.pl",
    ]);
  });
});

describe("blocked accounts", () => {
  it("get no notifications even though their device is still subscribed", () => {
    const access = [{ email: "ola@samorzad.ue.wroc.pl", role: "zablokowany" as const }];
    expect(selectRecipients(entries, "nowy_partner", { access }).map((e) => e.email)).toEqual(["ania@samorzad.ue.wroc.pl"]);
  });
});

const payload = { title: "Nowy partner w Bazie KZ", body: "Odra Energia", url: "/firma/F-0001" };

function storeOf(list: PushEntry[]): PushStore & { removed: string[] } {
  const removed: string[] = [];
  return { removed, list: async () => list, remove: async (endpoints) => void removed.push(...endpoints) };
}

describe("notifyWith", () => {
  it("removes subscriptions that are gone (410) and keeps sending to the rest", async () => {
    const store = storeOf(entries);
    const sender = vi.fn(async (s: PushEntry["subscription"]) => {
      if (s.endpoint.includes("ania")) throw Object.assign(new Error("gone"), { statusCode: 410 });
    });
    const result = await notifyWith(sender, store, "nowy_partner", payload);
    expect(result).toEqual({ sent: 1, removed: 1 });
    expect(store.removed).toEqual(["https://push.example/ania@samorzad.ue.wroc.pl"]);
  });

  it("removes all dead subscriptions in one call", async () => {
    const store = { list: async () => entries, remove: vi.fn(async () => {}) };
    await notifyWith(async () => { throw Object.assign(new Error("gone"), { statusCode: 410 }); }, store, "nowy_partner", payload);
    expect(store.remove).toHaveBeenCalledTimes(1);
  });

  it("does not remove a subscription on a temporary error", async () => {
    const store = storeOf(entries);
    const sender = vi.fn(async (s: PushEntry["subscription"]) => {
      if (s.endpoint.includes("ania")) throw Object.assign(new Error("boom"), { statusCode: 500 });
    });
    const result = await notifyWith(sender, store, "nowy_partner", payload);
    expect(result).toEqual({ sent: 1, removed: 0 });
    expect(store.removed).toEqual([]);
  });

  it("sends the payload as JSON", async () => {
    const sender = vi.fn(async (_s: PushEntry["subscription"], _body: string) => {});
    await notifyWith(sender, storeOf([entries[0]]), "nowy_partner", payload);
    expect(JSON.parse(sender.mock.calls[0][1])).toEqual(payload);
  });
});
