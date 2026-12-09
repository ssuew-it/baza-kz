import { roleAtLeast } from "@/lib/auth/domain";
import type { Role } from "@/lib/sheets/schema";

/** Notification kinds a user can opt into. Add a line here to introduce a new kind. */
export const PUSH_KINDS = [
  { kind: "nowy_partner", label: "Nowy partner w bazie", minRole: "przegladajacy" },
  { kind: "nowe_zgloszenie", label: "Nowe zgłoszenie kontaktu do rozpatrzenia", minRole: "edytor" },
] as const satisfies readonly { kind: string; label: string; minRole: Role }[];

export type PushKind = (typeof PUSH_KINDS)[number]["kind"];

export const isPushKind = (k: string): k is PushKind => PUSH_KINDS.some((p) => p.kind === k);

export const pushKindsFor = (role: Role) => PUSH_KINDS.filter((p) => roleAtLeast(role, p.minRole));
