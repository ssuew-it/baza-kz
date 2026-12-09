import { currentUser } from "@/lib/auth/session";

const escapeXml = (s: string) =>
  s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);

/** Repeating diagonal "name · email · date" over the whole screen, so every screenshot names its author. */
export async function Watermark() {
  const user = await currentUser();
  if (!user) return null;
  const date = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw" }).format(new Date());
  const text = escapeXml(`${user.name} · ${user.email} · ${date}`);
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='220'>` +
    `<text x='0' y='130' transform='rotate(-22 210 110)' fill='%23172033' ` +
    `font-family='sans-serif' font-size='14' font-weight='600'>${encodeURIComponent(text)}</text></svg>`;
  return (
    <div
      aria-hidden="true"
      className="watermark"
      style={{ backgroundImage: `url("data:image/svg+xml;utf8,${svg}")` }}
    />
  );
}
