import { readBody, reply } from "@/lib/server/request";
import { sendCode } from "@/lib/server/verify";

const STATUS: Record<string, number> = { invalid: 400, bad_number: 400, too_many: 429, unavailable: 502 };

/** Sends a code by text, WhatsApp, phone call or email */
export async function POST(req: Request) {
  const b = await readBody(req, "start", 10);
  if (b instanceof Response) return b;
  const error = await sendCode(b.channel ?? "", b.to ?? "");
  return error ? reply(STATUS[error] ?? 502, { ok: false, error }) : reply(200, { ok: true });
}
