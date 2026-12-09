import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth/session";
import { driveFileId } from "@/lib/drive";
import { companyByRef } from "@/lib/domain/queries";
import { driveApi } from "@/lib/sheets/client";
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
    const drive = driveApi();
    const meta = await drive.files.get({ fileId, fields: "mimeType", supportsAllDrives: true });
    const mime = meta.data.mimeType ?? "";
    if (!mime.startsWith("image/")) return new NextResponse(null, { status: 415 });
    const file = await drive.files.get({ fileId, alt: "media", supportsAllDrives: true }, { responseType: "arraybuffer" });
    return new NextResponse(file.data as ArrayBuffer, {
      headers: { "Content-Type": mime, "Cache-Control": "private, max-age=3600" },
    });
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
