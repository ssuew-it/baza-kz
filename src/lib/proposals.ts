import "server-only";
import { isDemo } from "@/lib/demo";
import { nextId } from "@/lib/domain/ids";
import { columnOf, toRow } from "@/lib/domain/rows";
import { appendRow, readTab } from "@/lib/sheets/client";
import { parseProposals } from "@/lib/sheets/parse";
import type { Proposal, ProposalStatus } from "@/lib/sheets/schema";
import type { ProposalInput } from "@/lib/validation";
import { updateById } from "@/lib/writes";

const demoProposals: Proposal[] = [
  {
    rowNumber: 2, id: "Z-0001", time: "2026-12-08T09:12:00.000Z", author: "demo.dzialacz@samorzad.ue.wroc.pl",
    company: "Kawiarnia Pod Zegarem", industry: "gastronomia", contactPerson: "Pani Marta, właścicielka", contact: "kontakt przez Instagram",
    project: "DA26", note: "Chętnie dadzą vouchery na nagrody.", status: "nowe", reason: "", reviewedBy: "",
  },
];

/** Fresh read (proposals are not in the cached snapshot — only editors may see them). */
export async function readProposals(): Promise<Proposal[]> {
  if (isDemo()) return [...demoProposals];
  return parseProposals(await readTab("zgloszenia"));
}

export async function appendProposal(input: ProposalInput, author: string): Promise<string> {
  const sheet = await readTab("zgloszenia");
  const id = nextId("Z", columnOf("zgloszenia", sheet, "id")?.cells ?? []);
  const row = { ...input, id, time: new Date().toISOString(), author, status: "nowe", reason: "", reviewedBy: "" };
  await appendRow("zgloszenia", toRow("zgloszenia", row, sheet[0] ?? []));
  return id;
}

export async function setProposalStatus(id: string, status: Exclude<ProposalStatus, "nowe">, reviewer: string, reason = ""): Promise<boolean> {
  return updateById("zgloszenia", id, { status, reason, reviewedBy: reviewer });
}
