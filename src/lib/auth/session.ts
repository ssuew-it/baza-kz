import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { DEMO_USER, demoDelay, isDemo } from "@/lib/demo";
import { auth } from "@/auth";
import { env } from "@/lib/env";
import { getSnapshot, readAccess } from "@/lib/sheets/snapshot";
import type { AccessEntry, Role } from "@/lib/sheets/schema";
import { getRole, isAllowedEmail, isBlocked, roleAtLeast } from "./domain";

export type SessionUser = { email: string; name: string; image?: string; role: Role };

async function resolveUser(loadAccess: () => Promise<AccessEntry[]>): Promise<SessionUser | null> {
  // Auth.js draws random values, which must not run while a page is being prerendered.
  await connection();
  if (isDemo()) {
    await demoDelay();
    return { ...DEMO_USER };
  }
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();
  if (!email || !isAllowedEmail(email, true, env.ALLOWED_DOMAIN)) return null;
  const access = await loadAccess();
  if (isBlocked(email, access)) return null;
  return {
    email,
    name: session?.user?.name ?? email,
    image: session?.user?.image ?? undefined,
    role: getRole(email, access),
  };
}

/** Current user or null, with the role from the cached snapshot. Enough for viewing pages. */
export const currentUser = cache(() => resolveUser(async () => (await getSnapshot()).access));

/** Same, but the role is read from the sheet now. For writes, contact details and editor/admin pages. */
export const currentUserFresh = cache(() => resolveUser(readAccess));

export async function requireUser(): Promise<SessionUser> {
  const user = await currentUser();
  if (!user) redirect("/login");
  return user;
}

export class ForbiddenError extends Error {
  constructor() {
    super("Brak uprawnień");
  }
}

export async function requireRole(min: Exclude<Role, "przegladajacy">): Promise<SessionUser> {
  const user = await currentUserFresh();
  if (!user || !roleAtLeast(user.role, min)) throw new ForbiddenError();
  return user;
}

/** For editor-only pages: viewers are sent back to the start page. */
export async function requireEditorPage(): Promise<SessionUser> {
  const user = await currentUserFresh();
  if (!user) redirect("/login");
  if (!roleAtLeast(user.role, "edytor")) redirect("/");
  return user;
}

/** For admin-only pages: everyone else is sent back to the start page. */
export async function requireAdminPage(): Promise<SessionUser> {
  const user = await currentUserFresh();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/");
  return user;
}
