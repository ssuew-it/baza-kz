import { ROLES, type AccessEntry, type Role } from "@/lib/sheets/schema";

export function isAllowedEmail(
  email: string | null | undefined,
  verified: boolean | undefined,
  domain: string,
): boolean {
  if (!email || verified !== true) return false;
  const at = email.lastIndexOf("@");
  return at > 0 && email.slice(at + 1).toLowerCase() === domain.toLowerCase();
}

export function isBlocked(email: string, access: AccessEntry[]): boolean {
  const wanted = email.trim().toLowerCase();
  return access.some((entry) => entry.email === wanted && entry.role === "zablokowany");
}

export function getRole(email: string, access: AccessEntry[]): Role {
  const wanted = email.trim().toLowerCase();
  const role = access.find((entry) => entry.email === wanted)?.role;
  return role === "edytor" || role === "admin" ? role : "przegladajacy";
}

export function roleAtLeast(role: Role, min: Role): boolean {
  return ROLES.indexOf(role) >= ROLES.indexOf(min);
}
