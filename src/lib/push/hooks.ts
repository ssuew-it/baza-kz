import "server-only";
import type { CompanyInput } from "@/lib/validation";

/** Called after a company is created from the app. Filled in by the push module. */
export async function afterCompanyCreated(_company: CompanyInput & { id: string }, _authorEmail: string): Promise<void> {}
