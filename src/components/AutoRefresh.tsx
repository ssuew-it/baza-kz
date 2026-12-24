"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

/** The server needs about 1-3 s to read the sheet in the background after serving the older copy. */
const DELAY_MS = 4000;
const isForm = (path: string) => /\/(edycja|nowa|nowy|nowe)$/.test(path);

/** The page opened with an older copy of the base: swap in the current one, without interrupting a form. */
export function AutoRefresh({ readAt, stale }: { readAt: number; stale: boolean }) {
  const router = useRouter();
  const path = usePathname();
  useEffect(() => {
    if (!stale || isForm(path)) return;
    const timer = setTimeout(() => router.refresh(), DELAY_MS);
    return () => clearTimeout(timer);
  }, [readAt, stale, path, router]);
  return null;
}
