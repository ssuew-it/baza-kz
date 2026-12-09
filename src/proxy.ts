import { NextResponse } from "next/server";
import { auth } from "@/auth";

/** Optimistic gate: no session → /login. Pages and actions re-check the user server-side. */
export default auth((req) => {
  if (req.auth) return NextResponse.next();
  if (req.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Brak sesji" }, { status: 401 });
  }
  const url = new URL("/login", req.nextUrl.origin);
  return NextResponse.redirect(url);
});

export const config = {
  matcher: ["/((?!login|api/auth|manifest\\.webmanifest|sw\\.js|icons/|_next/|favicon\\.ico).*)"],
};
