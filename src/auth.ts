import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { isAllowedEmail } from "@/lib/auth/domain";

const domain = process.env.ALLOWED_DOMAIN || "samorzad.ue.wroc.pl";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 14 },
  pages: { signIn: "/login", error: "/login" },
  providers: [
    Google({
      authorization: { params: { hd: domain, prompt: "select_account" } },
    }),
  ],
  callbacks: {
    // Server-side domain check — the `hd` parameter alone can be bypassed.
    signIn({ profile }) {
      return isAllowedEmail(profile?.email, profile?.email_verified as boolean | undefined, domain);
    },
  },
});
