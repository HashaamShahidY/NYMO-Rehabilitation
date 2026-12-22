import { readBody, reply } from "@/lib/server/request";
import { sendLead } from "@/lib/server/lead";
import { checkContact, passesOk, verified } from "@/lib/server/verify";

/**
 * Receives the finished form. Everything is checked again here, so skipping the browser checks gets
 * nobody past the codes. Then it goes to the sales sheet: see lib/server/lead.ts.
 */
export async function POST(req: Request) {
  const b = await readBody(req, "enquiry", 10);
  if (b instanceof Response) return b;
  const name = (b.name ?? "").trim().slice(0, 120), business = (b.business ?? "").trim().slice(0, 160);
  if (name.length < 2 || business.length < 2) return reply(400, { ok: false, error: "invalid" });
  const r = await checkContact(b.phone ?? "", b.email ?? "");
  if ("errors" in r) return reply(400, { ok: false, errors: r.errors });
  if (!passesOk(r.contact, b.phone_pass ?? "", b.email_pass ?? "")) return reply(403, { ok: false, error: "not_verified" });

  const to = process.env.NYMO_ENQUIRY_URL;
  if (!to) {
    console.warn("NYMO enquiry received but not delivered: NYMO_ENQUIRY_URL is not set");
    return reply(200, { ok: true, delivered: false });
  }
  const get = (k: string, max: number) => (b[k] ?? "").replace(/\s+/g, " ").trim().slice(0, max);
  const v = verified();
  const sent = await sendLead(to, {
    name, business, phone: r.contact.phone, email: r.contact.email,
    intent: get("intent", 10), page: get("source_page", 200), button: get("source_button", 80), plan: get("package", 300), campaign: get("campaign", 300),
    phoneChecked: v.phone, emailChecked: v.email,
  });
  return sent ? reply(200, { ok: true, delivered: true }) : reply(502, { ok: false, error: "unavailable" });
}
