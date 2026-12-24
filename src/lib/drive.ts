import { fingerprint } from "@/lib/domain/ids";

/** Address of a company's logo in the app. Changes with the link in the sheet, so browsers may keep the image for long. */
export function logoSrc(ref: string, link: string): string | null {
  return link ? `/api/logo/${encodeURIComponent(ref)}?v=${fingerprint([link])}` : null;
}

/** Extracts a Google Drive file id from common share-link formats (files only, not folders). */
export function driveFileId(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (!/(^|\.)drive\.google\.com$|(^|\.)docs\.google\.com$/.test(parsed.hostname)) return null;
  const path = parsed.pathname.match(/\/file\/d\/([\w-]+)/);
  if (path) return path[1];
  if (/^\/(open|uc)$/.test(parsed.pathname)) return parsed.searchParams.get("id");
  return null;
}
