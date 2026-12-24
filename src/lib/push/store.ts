import "server-only";
import { columnOf, findRowById } from "@/lib/domain/rows";
import { parseTable } from "@/lib/sheets/parse";
import { appendRow, deleteRows, readTab, updateRow } from "@/lib/sheets/client";
import type { PushEntry } from "@/lib/sheets/schema";
import type { PushStore } from "./notify";

export function parsePush(values: string[][]): PushEntry[] {
  const entries: PushEntry[] = [];
  for (const r of parseTable(values, "push")) {
    try {
      const subscription = JSON.parse(r.subscription) as PushEntry["subscription"];
      if (!subscription?.endpoint || !subscription.keys?.p256dh || !subscription.keys.auth) continue;
      entries.push({
        rowNumber: Number(r.__row),
        email: r.email.toLowerCase(),
        subscription,
        kinds: r.kinds.split(",").map((k) => k.trim()).filter(Boolean),
        createdAt: r.createdAt,
      });
    } catch {
      // A broken row (edited by hand) is skipped, not fatal.
    }
  }
  return entries;
}

/** Row operations on _Push are serialized: deleting rows shifts the ones below. */
let queue: Promise<unknown> = Promise.resolve();
const serial = <T>(fn: () => Promise<T>): Promise<T> => {
  const next = queue.then(fn, fn);
  queue = next.catch(() => undefined);
  return next;
};

const endpointColumn = (values: string[][]) => {
  const col = columnOf("push", values, "subscription");
  if (!col) return [];
  return col.cells.map((cell, i) => {
    if (i === 0) return cell;
    try {
      return (JSON.parse(cell) as { endpoint?: string }).endpoint ?? "";
    } catch {
      return "";
    }
  });
};

export const sheetPushStore: PushStore & {
  upsert(email: string, subscription: PushEntry["subscription"], kinds: string[]): Promise<void>;
} = {
  async list() {
    return parsePush(await readTab("push"));
  },

  remove(endpoints) {
    return serial(async () => {
      const column = endpointColumn(await readTab("push"));
      await deleteRows("push", endpoints.map((e) => findRowById(column, e)).filter((row) => row !== null));
    });
  },

  upsert(email, subscription, kinds) {
    return serial(async () => {
      const values = await readTab("push");
      const row = findRowById(endpointColumn(values), subscription.endpoint);
      const data = [email.toLowerCase(), JSON.stringify(subscription), kinds.join(","), new Date().toISOString()];
      if (row) await updateRow("push", row, data);
      else await appendRow("push", data);
    });
  },
};
