import { Suspense } from "react";
import { signIn } from "@/auth";

const ERRORS: Record<string, string> = {
  AccessDenied: "Zaloguj się kontem @samorzad.ue.wroc.pl.",
};

async function LoginError({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { error } = await searchParams;
  if (typeof error !== "string") return null;
  return (
    <p role="alert" className="login-error">
      {ERRORS[error] ?? "Nie udało się zalogować. Spróbuj ponownie."}
    </p>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="login">
      <div className="login-card">
        <p className="login-kicker">Samorząd Studencki UEW · Komisja KZ</p>
        <h1 className="login-title">Baza KZ</h1>
        <p className="login-lead">Partnerzy, historia kontaktów i współprace długoterminowe w jednym miejscu.</p>
        <Suspense fallback={null}>
          <LoginError searchParams={searchParams} />
        </Suspense>
        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/" });
          }}
        >
          <button type="submit" className="btn btn-primary btn-block">
            Zaloguj przez Google
          </button>
        </form>
        <p className="login-note">Dostęp tylko dla działaczy z kontem w domenie samorzad.ue.wroc.pl.</p>
      </div>
    </main>
  );
}
