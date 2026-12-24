import "server-only";
import { cacheLife } from "next/cache";
import { withRetry } from "@/lib/retry";
import { driveApi } from "@/lib/sheets/client";

/** Larger files are served without the shared cache, which limits the size of one entry. */
const MAX_CACHED_BYTES = 1_000_000;

export type Logo = { mime: string; body: ArrayBuffer };

async function fetchLogo(fileId: string): Promise<Logo | null> {
  const drive = await driveApi();
  const file = await withRetry(() => drive.files.get({ fileId, alt: "media", supportsAllDrives: true }, { responseType: "arraybuffer" }));
  const headers = file.headers as unknown as Headers;
  const mime = (headers.get("content-type") ?? "").split(";")[0].trim();
  return mime.startsWith("image/") ? { mime, body: file.data as ArrayBuffer } : null;
}

type Stored = { mime: string; base64: string } | "not-image" | "too-big";

async function storedLogo(fileId: string): Promise<Stored> {
  "use cache: remote";
  cacheLife({ stale: 300, revalidate: 60 * 60 * 24, expire: 60 * 60 * 24 * 7 });
  const logo = await fetchLogo(fileId);
  if (!logo) return "not-image";
  if (logo.body.byteLength > MAX_CACHED_BYTES) return "too-big";
  return { mime: logo.mime, base64: Buffer.from(logo.body).toString("base64") };
}

/** Logo file from Drive, shared between users; null when the file is not an image. */
export async function getLogo(fileId: string): Promise<{ mime: string; body: BodyInit } | null> {
  const stored = await storedLogo(fileId);
  if (stored === "not-image") return null;
  if (stored === "too-big") return fetchLogo(fileId);
  return { mime: stored.mime, body: Buffer.from(stored.base64, "base64") };
}
