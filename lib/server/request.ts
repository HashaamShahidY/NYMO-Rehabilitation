/** Shared guards for the form's API routes */
export type Body = Record<string, string>;

const hits = new Map<string, { n: number; until: number }>();
/**
 * Slows down one visitor hammering a route. Kept in memory, so it is per server instance: a first
 * line only. Twilio's own limits (5 codes per number every 10 minutes) and Fraud Guard sit behind it.
 */
function limited(req: Request, name: string, max: number): boolean {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  const now = Date.now(), key = name + "|" + ip;
  if (hits.size > 5000) for (const [k, v] of hits) if (v.until < now) hits.delete(k);
  const h = hits.get(key);
  if (!h || h.until < now) { hits.set(key, { n: 1, until: now + 600_000 }); return false; }
  return ++h.n > max;
}

export const reply = (status: number, body: Record<string, unknown>) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Reads a small JSON body sent by this site's own pages; anything else gets the returned Response */
export async function readBody(req: Request, name: string, max: number): Promise<Body | Response> {
  let origin = "";
  try { origin = new URL(req.headers.get("origin") ?? "").host; } catch {}
  if (!origin || origin !== (req.headers.get("x-forwarded-host") ?? req.headers.get("host"))) return reply(403, { ok: false, error: "origin" });
  if (limited(req, name, max)) return reply(429, { ok: false, error: "too_many" });
  try {
    const text = await req.text();
    if (text.length > 8000) return reply(413, { ok: false, error: "invalid" });
    const json: unknown = JSON.parse(text);
    if (!json || typeof json !== "object") throw 0;
    return Object.fromEntries(Object.entries(json).filter(([, v]) => typeof v === "string")) as Body;
  } catch { return reply(400, { ok: false, error: "invalid" }); }
}
