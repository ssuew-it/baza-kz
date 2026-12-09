import { NextResponse } from "next/server";
import { auth } from "@/auth";

/** Optimistic gate: no session → /login. Pages and actions re-check the user server-side. */
const demo = process.env.NODE_ENV !== "production" && process.env.DEMO_MODE === "1";

export default auth((req) => {
  if (req.auth || demo) return NextResponse.next();
  if (req.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Brak sesji" }, { status: 401 });
  }
  const url = new URL("/login", req.nextUrl.origin);
  return NextResponse.redirect(url);
});

export const config = {
  matcher: ["/((?!login|api/auth|manifest\\.webmanifest|sw\\.js|icons/|brand/|og/|_next/|favicon\\.ico).*)"],
};
