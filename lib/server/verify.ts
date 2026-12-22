import { createHmac, timingSafeEqual } from "node:crypto";
import { resolve4, resolve6, resolveMx } from "node:dns/promises";
import { parsePhone, validEmail } from "@/lib/core/contact";

/**
 * Phone and email verification for the demo form, on Twilio Verify. Vercel only: the WordPress
 * theme does the same job in wordpress/theme/verify.php.
 *
 * Off until these are set in Vercel > Settings > Environment Variables (never in the code):
 *   TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_VERIFY_SERVICE_SID
 *   NYMO_VERIFY_CHANNELS  any of sms,whatsapp,call,email   (default: sms,call)
 * While it is off the form still checks formats, and sends without asking for a code.
 */
type Channel = "sms" | "whatsapp" | "call" | "email";
export type Kind = "phone" | "email";
const CHANNELS: Channel[] = ["sms", "whatsapp", "call", "email"];

function config() {
  const sid = process.env.TWILIO_ACCOUNT_SID, token = process.env.TWILIO_AUTH_TOKEN, service = process.env.TWILIO_VERIFY_SERVICE_SID;
  if (!sid || !token || !service) return null;
  const want = (process.env.NYMO_VERIFY_CHANNELS || "sms,call").toLowerCase().split(",").map((s) => s.trim());
  return { sid, token, service, channels: CHANNELS.filter((c) => want.includes(c)) };
}

/** Which ways of sending a code suit this number: landlines can only be called */
function phoneChannels(mobile: boolean): Channel[] {
  return (config()?.channels ?? []).filter((c) => c === "call" || (mobile && c !== "email"));
}
const phoneOn = () => (config()?.channels ?? []).some((c) => c !== "email");
const emailOn = () => (config()?.channels ?? []).includes("email");

export type Contact = { phone: string; email: string; channels: Channel[]; emailCode: boolean };

/** Checks both values; returns them tidied, with the ways a code can be sent */
export async function checkContact(phoneIn: string, emailIn: string): Promise<{ contact: Contact } | { errors: Record<string, string> }> {
  const errors: Record<string, string> = {};
  const p = parsePhone(phoneIn), email = emailIn.trim().toLowerCase();
  const channels = "error" in p ? [] : phoneChannels(p.mobile);
  if ("error" in p) errors.phone = p.error;
  else if (phoneOn() && !channels.length) errors.phone = "phone_mobile";
  if (!validEmail(email)) errors.email = "email_format";
  else if (!(await receivesEmail(email.split("@")[1]))) errors.email = "email_domain";
  if ("error" in p || Object.keys(errors).length) return { errors };
  return { contact: { phone: p.e164, email, channels, emailCode: emailOn() } };
}

/** False only when DNS says for certain that the domain takes no email; a DNS hiccup never blocks anyone */
async function receivesEmail(domain: string): Promise<boolean> {
  const none = (e: unknown) => ["ENOTFOUND", "ENODATA"].includes((e as { code?: string }).code ?? "");
  const lookup = async () => {
    try { return (await resolveMx(domain)).some((m) => m.exchange && m.exchange !== "."); } catch (e) { if (!none(e)) return true; }
    for (const find of [resolve4, resolve6]) {
      try { if ((await find(domain)).length) return true; } catch (e) { if (!none(e)) return true; }
    }
    return false;
  };
  return Promise.race([lookup(), new Promise<boolean>((r) => setTimeout(() => r(true), 3000))]);
}

async function twilio(path: string, form: Record<string, string>) {
  const c = config();
  if (!c) return { status: 503, code: 0, body: {} as Record<string, unknown> };
  try {
    const r = await fetch(`https://verify.twilio.com/v2/Services/${c.service}/${path}`, {
      method: "POST",
      headers: { Authorization: "Basic " + Buffer.from(`${c.sid}:${c.token}`).toString("base64"), "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(form).toString(),
      signal: AbortSignal.timeout(12000),
      cache: "no-store",
    });
    const body = (await r.json().catch(() => ({}))) as Record<string, unknown>;
    return { status: r.status, code: Number(body.code) || 0, body };
  } catch {
    return { status: 504, code: 0, body: {} as Record<string, unknown> };
  }
}

/** Sends a code. Returns "" when sent, or the reason it was not */
export async function sendCode(channel: string, to: string): Promise<string> {
  const clean = target(channel === "email" ? "email" : "phone", to);
  if (!clean) return "invalid";
  if (channel === "email" ? !emailOn() : !phoneChannels(clean.mobile).includes(channel as Channel)) return "invalid";
  const r = await twilio("Verifications", { To: clean.to, Channel: channel, ...(channel === "call" ? { Locale: "en-GB" } : {}) });
  if (r.status === 201 || r.status === 200) return "";
  if (r.status === 429 || [60203, 60207, 60212].includes(r.code)) return "too_many";
  if ([60200, 60205, 21211, 21614].includes(r.code)) return "bad_number";
  console.error(`NYMO verify: Twilio refused a ${channel} code (HTTP ${r.status}, code ${r.code})`); // no personal details in logs
  return "unavailable";
}

/** Checks a code. On success returns a signed pass that the enquiry must carry */
export async function checkCode(kind: Kind, to: string, code: string): Promise<{ pass: string } | { error: string }> {
  const clean = target(kind, to);
  if (!clean || !/^\d{4,10}$/.test(code)) return { error: "wrong" };
  const r = await twilio("VerificationCheck", { To: clean.to, Code: code });
  if (r.status === 404) return { error: "expired" };
  if (r.status === 429 || r.code === 60202) return { error: "too_many" };
  if (r.status !== 200 && r.status !== 201) {
    console.error(`NYMO verify: code check failed (HTTP ${r.status}, code ${r.code})`);
    return { error: "unavailable" };
  }
  if (r.body.status !== "approved") return { error: "wrong" };
  const until = Math.floor(Date.now() / 1000) + 1800;
  return { pass: `${until}.${sign(kind, clean.to, until)}` };
}

/** Does this enquiry carry a pass for everything that has to be verified? */
export function passesOk(c: Contact, phonePass: string, emailPass: string): boolean {
  return (!phoneOn() || passOk("phone", c.phone, phonePass)) && (!emailOn() || passOk("email", c.email, emailPass));
}
export const verified = () => ({ phone: phoneOn(), email: emailOn() });

function passOk(kind: Kind, to: string, pass: string): boolean {
  const [until, mac] = pass.split(".");
  if (!/^\d+$/.test(until) || !mac || Number(until) < Date.now() / 1000) return false;
  const want = Buffer.from(sign(kind, to, Number(until))), got = Buffer.from(mac);
  return want.length === got.length && timingSafeEqual(want, got);
}
function sign(kind: Kind, to: string, until: number): string {
  return createHmac("sha256", `nymo-verify:${config()?.token ?? ""}`).update(`${kind}|${to}|${until}`).digest("hex");
}
function target(kind: Kind, to: string): { to: string; mobile: boolean } | null {
  if (kind === "email") return validEmail(to) ? { to: to.trim().toLowerCase(), mobile: false } : null;
  const p = parsePhone(to);
  return "error" in p ? null : { to: p.e164, mobile: p.mobile };
}
