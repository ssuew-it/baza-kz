"use server";

import { z } from "zod";
import { currentUser } from "@/lib/auth/session";
import { isDemo } from "@/lib/demo";
import { pushKindsFor } from "@/lib/push/kinds";
import { sheetPushStore } from "@/lib/push/store";

const subscriptionSchema = z.object({
  endpoint: z.string().url().max(1000),
  keys: z.object({ p256dh: z.string().max(200), auth: z.string().max(100) }),
});

async function ownerOf(endpoint: string): Promise<string | null> {
  const entry = (await sheetPushStore.list()).find((e) => e.subscription.endpoint === endpoint);
  return entry?.email ?? null;
}

/** Saves which notification kinds this device wants. An empty list unsubscribes the device. */
export async function savePushSubscription(raw: unknown, kinds: string[]): Promise<{ ok: boolean; message?: string }> {
  const user = await currentUser();
  if (!user) return { ok: false, message: "Zaloguj się ponownie." };
  if (isDemo()) return { ok: false, message: "W trybie demo powiadomienia nie działają." };
  const sub = subscriptionSchema.safeParse(raw);
  if (!sub.success || !Array.isArray(kinds)) return { ok: false, message: "Przeglądarka zwróciła nieprawidłową subskrypcję." };

  const owner = await ownerOf(sub.data.endpoint);
  if (owner && owner !== user.email) return { ok: false, message: "To urządzenie jest przypisane do innego konta." };

  const allowed = new Set<string>(pushKindsFor(user.role).map((p) => p.kind));
  const valid = kinds.filter((k): k is string => typeof k === "string" && allowed.has(k));
  if (valid.length === 0) {
    if (owner) await sheetPushStore.remove([sub.data.endpoint]);
  } else {
    await sheetPushStore.upsert(user.email, sub.data, valid);
  }
  return { ok: true };
}

export async function getPushKinds(endpoint: unknown): Promise<string[]> {
  const user = await currentUser();
  if (!user || isDemo() || typeof endpoint !== "string") return [];
  const entry = (await sheetPushStore.list()).find((e) => e.subscription.endpoint === endpoint);
  return entry && entry.email === user.email ? entry.kinds : [];
}
