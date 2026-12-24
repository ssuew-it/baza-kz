import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth/session";
import { driveFileId } from "@/lib/drive";
import { companyByRef } from "@/lib/domain/queries";
import { getLogo } from "@/lib/logo";
import { getSnapshot } from "@/lib/sheets/snapshot";

/** Serves a company logo. Drive files are fetched with the service account, so the logo folder can stay private. */
export async function GET(_req: Request, ctx: RouteContext<"/api/logo/[ref]">) {
  if (!(await currentUser())) return new NextResponse(null, { status: 401 });
  const { ref } = await ctx.params;
  const company = companyByRef(await getSnapshot(), decodeURIComponent(ref));
  if (!company?.logo) return new NextResponse(null, { status: 404 });

  const fileId = driveFileId(company.logo);
  if (!fileId) {
    if (!/^https?:\/\//.test(company.logo)) return new NextResponse(null, { status: 404 });
    return NextResponse.redirect(company.logo, 302);
  }

  try {
    const logo = await getLogo(fileId);
    if (!logo) return new NextResponse(null, { status: 415 });
    return new NextResponse(logo.body, {
      headers: {
        "Content-Type": logo.mime,
        "Cache-Control": "private, max-age=2592000",
        // An SVG opened directly must not run scripts on the app's origin.
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
