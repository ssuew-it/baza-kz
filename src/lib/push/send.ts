import "server-only";
import { sendNotification, setVapidDetails } from "web-push";
import { isDemo } from "@/lib/demo";
import { env } from "@/lib/env";
import type { PushKind } from "./kinds";
import { notifyWith, type PushPayload, type PushSender } from "./notify";
import { sheetPushStore } from "./store";

let configured = false;

/** Sends a notification of `kind` to everyone who opted in. Never throws. */
export async function notify(kind: PushKind, payload: PushPayload, opts: { excludeEmail?: string; onlyEmails?: Set<string> } = {}) {
  if (isDemo()) return { sent: 0, removed: 0 };
  try {
    if (!configured) {
      setVapidDetails(env.VAPID_SUBJECT, env.VAPID_PUBLIC_KEY, env.VAPID_PRIVATE_KEY);
      configured = true;
    }
    const send: PushSender = (subscription, body) => sendNotification(subscription, body, { TTL: 60 * 60 * 24 });
    return await notifyWith(send, sheetPushStore, kind, payload, opts);
  } catch (error) {
    console.error("[push] notify failed", error);
    return { sent: 0, removed: 0 };
  }
}
