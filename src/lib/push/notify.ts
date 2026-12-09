import type { PushEntry } from "@/lib/sheets/schema";
import type { PushKind } from "./kinds";

export type PushPayload = { title: string; body: string; url: string };
export type PushSender = (subscription: PushEntry["subscription"], payload: string) => Promise<unknown>;
export type PushStore = { list(): Promise<PushEntry[]>; remove(endpoint: string): Promise<void> };

export function selectRecipients(entries: PushEntry[], kind: PushKind, excludeEmail?: string): PushEntry[] {
  const skip = excludeEmail?.toLowerCase();
  return entries.filter((e) => e.kinds.includes(kind) && e.email.toLowerCase() !== skip);
}

/** Sends to every opted-in subscription; drops subscriptions the push service reports as gone. */
export async function notifyWith(
  send: PushSender,
  store: PushStore,
  kind: PushKind,
  payload: PushPayload,
  opts: { excludeEmail?: string } = {},
): Promise<{ sent: number; removed: number }> {
  const recipients = selectRecipients(await store.list(), kind, opts.excludeEmail);
  const body = JSON.stringify(payload);
  let sent = 0;
  let removed = 0;
  await Promise.all(
    recipients.map(async (r) => {
      try {
        await send(r.subscription, body);
        sent++;
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) {
          await store.remove(r.subscription.endpoint);
          removed++;
        }
      }
    }),
  );
  return { sent, removed };
}
