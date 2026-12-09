import Link from "next/link";
import { LogOut, Settings } from "lucide-react";
import { signOut } from "@/auth";
import { currentUser } from "@/lib/auth/session";

const ROLE_LABEL = { przegladajacy: null, edytor: "Edytor", admin: "Admin" } as const;

export async function UserBadge() {
  const user = await currentUser();
  if (!user) return null;
  const role = ROLE_LABEL[user.role];
  return (
    <div className="navbar-end">
      {role && <span className="role-pill">{role}</span>}
      <span className="user-name">{user.name}</span>
      {user.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="avatar" src={user.image} alt="" referrerPolicy="no-referrer" />
      ) : (
        <span className="avatar" aria-hidden="true">
          {user.name.slice(0, 1).toUpperCase()}
        </span>
      )}
      <Link href="/ustawienia" className="icon-btn" aria-label="Ustawienia" title="Ustawienia">
        <Settings aria-hidden="true" />
      </Link>
      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/login" });
        }}
      >
        <button type="submit" className="icon-btn" aria-label="Wyloguj" title="Wyloguj">
          <LogOut aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
