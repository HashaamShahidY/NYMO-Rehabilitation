import { readBody, reply } from "@/lib/server/request";
import { checkContact } from "@/lib/server/verify";

/** Checks the phone number and email address, and says how each can be verified */
export async function POST(req: Request) {
  const b = await readBody(req, "begin", 30);
  if (b instanceof Response) return b;
  const r = await checkContact(b.phone ?? "", b.email ?? "");
  return "errors" in r ? reply(400, { ok: false, errors: r.errors }) : reply(200, { ok: true, ...r.contact });
}
