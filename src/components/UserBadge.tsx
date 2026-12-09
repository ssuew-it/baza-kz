import { signOut } from "@/auth";
import { currentUser } from "@/lib/auth/session";

const ROLE_LABEL = { przegladajacy: null, edytor: "edytor", admin: "admin" } as const;

export async function UserBadge() {
  const user = await currentUser();
  if (!user) return null;
  const role = ROLE_LABEL[user.role];
  return (
    <div className="userbadge">
      {role && <span className="role-chip">{role}</span>}
      <span className="userbadge-name">{user.name}</span>
      {user.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.image} alt="" referrerPolicy="no-referrer" />
      ) : (
        <span className="avatar">{user.name.slice(0, 1).toUpperCase()}</span>
      )}
      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/login" });
        }}
      >
        <button type="submit" className="btn btn-small">
          Wyloguj
        </button>
      </form>
    </div>
  );
}
