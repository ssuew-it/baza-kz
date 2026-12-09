import type { PushEntry } from "@/lib/sheets/schema";
import type { PushKind } from "./kinds";

export type PushPayload = { title: string; body: string; url: string };
export type PushSender = (subscription: PushEntry["subscription"], payload: string) => Promise<unknown>;
export type PushStore = { list(): Promise<PushEntry[]>; remove(endpoint: string): Promise<void> };

/** `onlyEmails` (lower-case) narrows delivery, e.g. to current editors — roles can change after opting in. */
export function selectRecipients(entries: PushEntry[], kind: PushKind, excludeEmail?: string, onlyEmails?: Set<string>): PushEntry[] {
  const skip = excludeEmail?.toLowerCase();
  return entries.filter((e) => {
    const who = e.email.toLowerCase();
    return e.kinds.includes(kind) && who !== skip && (!onlyEmails || onlyEmails.has(who));
  });
}

/** Sends to every opted-in subscription; drops subscriptions the push service reports as gone. */
export async function notifyWith(
  send: PushSender,
  store: PushStore,
  kind: PushKind,
  payload: PushPayload,
  opts: { excludeEmail?: string; onlyEmails?: Set<string> } = {},
): Promise<{ sent: number; removed: number }> {
  const recipients = selectRecipients(await store.list(), kind, opts.excludeEmail, opts.onlyEmails);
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
