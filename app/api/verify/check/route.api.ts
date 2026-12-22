import { readBody, reply } from "@/lib/server/request";
import { checkCode } from "@/lib/server/verify";

const STATUS: Record<string, number> = { wrong: 400, expired: 410, too_many: 429, unavailable: 502 };

/** Checks the code someone typed in */
export async function POST(req: Request) {
  const b = await readBody(req, "check", 30);
  if (b instanceof Response) return b;
  const r = await checkCode(b.kind === "email" ? "email" : "phone", b.to ?? "", (b.code ?? "").replace(/\s/g, ""));
  return "error" in r ? reply(STATUS[r.error] ?? 502, { ok: false, error: r.error }) : reply(200, { ok: true, pass: r.pass });
}
