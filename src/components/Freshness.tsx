import { currentUser } from "@/lib/auth/session";
import { snapshotAge } from "@/lib/sheets/snapshot";
import { AutoRefresh } from "./AutoRefresh";

export async function Freshness() {
  if (!(await currentUser())) return null;
  const age = await snapshotAge();
  return age && <AutoRefresh {...age} />;
}
