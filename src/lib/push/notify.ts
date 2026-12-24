import { isBlocked } from "@/lib/auth/domain";
import type { AccessEntry, PushEntry } from "@/lib/sheets/schema";
import type { PushKind } from "./kinds";

export type PushPayload = { title: string; body: string; url: string };
export type PushSender = (subscription: PushEntry["subscription"], payload: string) => Promise<unknown>;
export type PushStore = { list(): Promise<PushEntry[]>; remove(endpoints: string[]): Promise<void> };

/**
 * `onlyEmails` (lower-case) narrows delivery, e.g. to current editors — roles can change after opting in.
 * `access` drops blocked accounts, whose devices stay subscribed.
 */
export type Audience = { excludeEmail?: string; onlyEmails?: Set<string>; access?: AccessEntry[] };

export function selectRecipients(entries: PushEntry[], kind: PushKind, { excludeEmail, onlyEmails, access = [] }: Audience = {}): PushEntry[] {
  const skip = excludeEmail?.toLowerCase();
  return entries.filter((e) => {
    const who = e.email.toLowerCase();
    return e.kinds.includes(kind) && who !== skip && (!onlyEmails || onlyEmails.has(who)) && !isBlocked(who, access);
  });
}

/** Sends to every opted-in subscription; drops subscriptions the push service reports as gone. */
export async function notifyWith(
  send: PushSender,
  store: PushStore,
  kind: PushKind,
  payload: PushPayload,
  opts: Audience = {},
): Promise<{ sent: number; removed: number }> {
  const recipients = selectRecipients(await store.list(), kind, opts);
  const body = JSON.stringify(payload);
  let sent = 0;
  const gone: string[] = [];
  await Promise.all(
    recipients.map(async (r) => {
      try {
        await send(r.subscription, body);
        sent++;
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) gone.push(r.subscription.endpoint);
      }
    }),
  );
  if (gone.length > 0) await store.remove(gone);
  return { sent, removed: gone.length };
}
