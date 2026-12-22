/**
 * Sends a finished enquiry to the Make webhook that fills the "Nymo Sales Database" sheet.
 * Same shape as NYMO's other websites: a form-encoded POST, with field names that match the sheet
 * (name, email, phone, businessName, notes, leadSource). The WordPress theme has the same in
 * nymo_send_lead() in wordpress/theme/functions.php: change both together.
 *
 * The address is a secret (anyone who has it can write to the sheet) and this repository is public,
 * so it lives in the NYMO_ENQUIRY_URL environment variable, never in the code.
 */
export type Lead = { name: string; business: string; phone: string; email: string; intent: string; page: string; button: string; plan: string; campaign: string; phoneChecked: boolean; emailChecked: boolean };

const WHAT: Record<string, string> = { demo: "Demo request", quote: "Quote request", speak: "Call-back request" };

/** A cell starting with = + - or @ would run as a formula in the sheet */
const text = (v: string) => v.replace(/^[\s=+\-@]+/, "");
/** +447700900123 -> 07700 900123: the space stops the sheet dropping the first 0 */
const phone = (e164: string) => { const n = "0" + e164.slice(3), at = n.startsWith("07") ? 5 : 4; return n.slice(0, at) + " " + n.slice(at); };

export function leadFields(l: Lead): Record<string, string> {
  const yes = (v: boolean) => (v ? "checked with a code" : "not checked with a code");
  return {
    name: text(l.name),
    email: /^[=+\-@]/.test(l.email) ? "'" + l.email : l.email,
    phone: phone(l.phone),
    businessName: text(l.business),
    notes: [
      WHAT[l.intent] ?? WHAT.demo,
      l.plan && `Plan: ${l.plan}`,
      `Page: ${l.page || "unknown"}`,
      `Button: ${l.button || "Direct"}`,
      l.campaign && `Campaign: ${l.campaign}`,
      `Phone ${yes(l.phoneChecked)}, email ${yes(l.emailChecked)}`,
    ].filter(Boolean).join(" | "),
    leadSource: "Nymo Rehabilitation",
  };
}

/** True once the webhook has accepted the enquiry */
export async function sendLead(url: string, lead: Lead): Promise<boolean> {
  try {
    const r = await fetch(url, { method: "POST", body: new URLSearchParams(leadFields(lead)), signal: AbortSignal.timeout(12000), redirect: "error", cache: "no-store" });
    if (r.ok) return true;
    console.error(`NYMO enquiry: the webhook answered HTTP ${r.status}`); // no personal details or address in logs
  } catch { console.error("NYMO enquiry: the webhook could not be reached"); }
  return false;
}
