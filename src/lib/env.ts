import { z } from "zod";

const schema = z.object({
  GOOGLE_SHEET_ID: z.string().min(1),
  GOOGLE_SA_EMAIL: z.string().min(1),
  GOOGLE_SA_PRIVATE_KEY: z
    .string()
    .min(1)
    .transform((key) => key.replace(/\\n/g, "\n")),
  AUTH_SECRET: z.string().min(1),
  AUTH_GOOGLE_ID: z.string().min(1),
  AUTH_GOOGLE_SECRET: z.string().min(1),
  VAPID_PUBLIC_KEY: z.string().min(1),
  VAPID_PRIVATE_KEY: z.string().min(1),
  VAPID_SUBJECT: z.string().min(1),
  ALLOWED_DOMAIN: z.string().min(1).default("samorzad.ue.wroc.pl"),
});

export type Env = z.infer<typeof schema>;

export function parseEnv(raw: Record<string, string | undefined>): Env {
  const result = schema.safeParse(raw);
  if (!result.success) {
    const names = result.error.issues.map((issue) => issue.path.join(".")).join(", ");
    throw new Error(`Brakujące lub błędne zmienne środowiskowe: ${names}`);
  }
  return result.data;
}

let cached: Env | undefined;

/** Lazily parsed so `next build` works without runtime secrets. */
export const env: Env = new Proxy({} as Env, {
  get(_target, prop: string) {
    cached ??= parseEnv(process.env);
    return cached[prop as keyof Env];
  },
});
