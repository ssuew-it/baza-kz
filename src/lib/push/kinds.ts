/** Notification kinds a user can opt into. Add a line here to introduce a new kind. */
export const PUSH_KINDS = [{ kind: "nowy_partner", label: "Nowy partner w bazie" }] as const;

export type PushKind = (typeof PUSH_KINDS)[number]["kind"];

export const isPushKind = (k: string): k is PushKind => PUSH_KINDS.some((p) => p.kind === k);
