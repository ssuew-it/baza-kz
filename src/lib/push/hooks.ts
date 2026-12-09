import "server-only";
import type { CompanyInput } from "@/lib/validation";
import { notify } from "./send";

/** Called after a company is created from the app. */
export async function afterCompanyCreated(company: CompanyInput & { id: string }, authorEmail: string): Promise<void> {
  await notify(
    "nowy_partner",
    { title: "Nowy partner w Bazie KZ", body: company.name, url: `/firma/${encodeURIComponent(company.id)}` },
    { excludeEmail: authorEmail },
  );
}
