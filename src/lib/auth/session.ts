import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { DEMO_USER, isDemo } from "@/lib/demo";
import { auth } from "@/auth";
import { env } from "@/lib/env";
import { getSnapshot } from "@/lib/sheets/snapshot";
import type { Role } from "@/lib/sheets/schema";
import { getRole, isAllowedEmail, isBlocked, roleAtLeast } from "./domain";

export type SessionUser = { email: string; name: string; image?: string; role: Role };

/** Current user or null. Role is read from the sheet on every request (revocation within ~60 s). */
export const currentUser = cache(async (): Promise<SessionUser | null> => {
  if (isDemo()) {
    await connection();
    return { ...DEMO_USER };
  }
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();
  if (!email || !isAllowedEmail(email, true, env.ALLOWED_DOMAIN)) return null;
  const snapshot = await getSnapshot();
  if (isBlocked(email, snapshot.access)) return null;
  return {
    email,
    name: session?.user?.name ?? email,
    image: session?.user?.image ?? undefined,
    role: getRole(email, snapshot.access),
  };
});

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
  const user = await currentUser();
  if (!user || !roleAtLeast(user.role, min)) throw new ForbiddenError();
  return user;
}

/** For editor-only pages: viewers are sent back to the start page. */
export async function requireEditorPage(): Promise<SessionUser> {
  const user = await requireUser();
  if (!roleAtLeast(user.role, "edytor")) redirect("/");
  return user;
}

/** For admin-only pages: everyone else is sent back to the start page. */
export async function requireAdminPage(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/");
  return user;
}
