/**
 * The OpenDive Plus key server, one function:
 *   the site    GET /account   POST /checkout   POST /portal        (signed in: a Supabase access token)
 *   the app     GET /licence   POST /chat/completions   POST /v1/tools/asr        (its licence key)
 *   Stripe      POST /stripe                                        (signed)
 * It passes model calls on to DeepSeek and counts what they cost. It keeps no screen, voice or text, and logs none.
 */
import Stripe from "stripe";

export interface Deps {
  /** Runs a database function from supabase/migrations. */
  rpc: (name: string, args: Record<string, unknown>) => Promise<unknown>;
  env: (name: string) => string;
  fetch: typeof fetch;
  now: () => Date;
  /** Finishes work after the reply is sent. */
  later: (work: Promise<unknown>) => void;
}

interface Account {
  user_id: string;
  licence: string;
  plan: "free" | "plus";
  used_micro: number;
  cap_micro: number;
  period_end: string | null;
  cancels: boolean;
  customer: string | null;
}

/** What the app and the site call one request, in micro-dollars: a request at DeepSeek's peak price. */
export const REQUEST_MICRO = 5000;
/** Set aside before each model call, then corrected to the real cost. */
export const HOLD_MICRO = 3000;
const MODEL = "deepseek-flash";
const MAX_TOKENS = 4000;
const MAX_BODY = 8_000_000;
const DEEPSEEK = "https://api.deepseek.com";
/** Dollars per million tokens is micro-dollars per token. Off-peak is half. api-docs.deepseek.com/quick_start/pricing, 2026-12-27. */
const PRICE = { hit: 0.006, miss: 0.3, out: 1.2 };
const ASR_MICRO_PER_SECOND = 0.116e6 / 3600;
/** What the app sends of a chat request; anything else is dropped. */
const CHAT_FIELDS = ["messages", "max_tokens", "temperature", "stream", "response_format", "thinking", "reasoning_effort", "stop"];

class Refused extends Error {
  constructor(readonly status: number, readonly code: string, message: string) {
    super(message);
  }
}

/** Peak: 01-04 and 06-10 UTC, Monday to Friday. ponytail: Chinese holidays count as peak here, so we never undercount. */
export function peak(at: Date): boolean {
  const h = at.getUTCHours(), day = at.getUTCDay();
  return day >= 1 && day <= 5 && ((h >= 1 && h < 4) || (h >= 6 && h < 10));
}

interface Usage {
  prompt_tokens?: number;
  prompt_cache_hit_tokens?: number;
  completion_tokens?: number;
}

export function chatCost(u: Usage, at: Date): number {
  const hit = u.prompt_cache_hit_tokens ?? 0, miss = Math.max(0, (u.prompt_tokens ?? 0) - hit);
  return Math.ceil((hit * PRICE.hit + miss * PRICE.miss + (u.completion_tokens ?? 0) * PRICE.out) * (peak(at) ? 1 : 0.5));
}

/** Seconds of sound in a WAV file, from its size: the header is the sender's word, so its rate is kept within reason. */
export function wavSeconds(bytes: Uint8Array): number {
  const said = bytes.length >= 44 ? new DataView(bytes.buffer, bytes.byteOffset).getUint32(28, true) : 0;
  return bytes.length / Math.min(Math.max(said, 16_000), 96_000);
}

const shown = (a: Account) => ({
  plan: a.plan,
  limit: a.cap_micro / REQUEST_MICRO,
  left: Math.max(0, Math.floor((a.cap_micro - a.used_micro) / REQUEST_MICRO)),
  renews: a.plan === "plus" ? a.period_end : null,
  cancels: a.cancels,
});

const bearer = (req: Request) => req.headers.get("authorization")?.match(/^Bearer (\S{10,4000})$/)?.[1] ?? "";

export async function handle(req: Request, deps: Deps): Promise<Response> {
  const site = deps.env("SITE_URL");
  const cors = {
    "access-control-allow-origin": site,
    "access-control-allow-headers": "authorization, content-type",
    "access-control-allow-methods": "GET, POST",
    vary: "origin",
  };
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  const path = new URL(req.url).pathname.replace(/^(\/functions\/v1)?\/plus/, "");
  try {
    const res = await route(`${req.method} ${path}`, req, deps);
    for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
    return res;
  } catch (e) {
    const known = e instanceof Refused;
    if (!known) console.error(`${req.method} ${path}:`, e instanceof Error ? e.message : "failed");
    const error = known ? { code: e.code, message: e.message } : { code: "server_error", message: "Something went wrong on our side. Try again." };
    return Response.json({ error }, { status: known ? e.status : 500, headers: cors });
  }
}

async function route(what: string, req: Request, deps: Deps): Promise<Response> {
  switch (what) {
    case "GET /account": {
      const user = await signedIn(req, deps);
      const a = await deps.rpc("open_account", { p_user: user.id }) as Account & { created: boolean };
      if (a.created) track(deps, "account_created", a.user_id);
      return Response.json({ email: user.email, licence: a.licence, ...shown(a) });
    }
    case "POST /checkout": return await checkout(req, deps);
    case "POST /portal": {
      const user = await signedIn(req, deps);
      const a = await deps.rpc("open_account", { p_user: user.id }) as Account;
      if (!a.customer) throw new Refused(409, "no_subscription", "There is no subscription to manage yet.");
      return Response.json({ url: await portal(deps, a.customer) });
    }
    case "POST /stripe": return await fromStripe(req, deps);
    case "GET /licence": {
      const a = await deps.rpc("check_licence", { p_licence: bearer(req) }) as (Account & { connected: boolean }) | null;
      if (!a) throw badKey();
      if (a.connected) track(deps, "app_connected", a.user_id, { plan: a.plan });
      return Response.json(shown(a));
    }
    case "POST /chat/completions": return await chat(req, deps);
    case "POST /v1/tools/asr": return await hear(req, deps);
  }
  throw new Refused(404, "not_found", "There is nothing here.");
}

const badKey = () => new Refused(401, "bad_key", "This OpenDive key is not valid. Copy it again from opendive.sh/account.");

async function signedIn(req: Request, deps: Deps): Promise<{ id: string; email: string }> {
  const token = bearer(req);
  const res = token && await deps.fetch(`${deps.env("SUPABASE_URL")}/auth/v1/user`, {
    headers: { apikey: deps.env("SUPABASE_ANON_KEY"), authorization: `Bearer ${token}` },
  });
  if (!res || !res.ok) throw new Refused(401, "signed_out", "Sign in again.");
  const { id, email } = await res.json();
  return { id, email };
}

// ---- Stripe

const stripeFor = (deps: Deps) => new Stripe(deps.env("STRIPE_API_KEY"), { httpClient: Stripe.createFetchHttpClient(deps.fetch) });

async function portal(deps: Deps, customer: string): Promise<string> {
  return (await stripeFor(deps).billingPortal.sessions.create({ customer, return_url: `${deps.env("SITE_URL")}/account/` })).url;
}

async function checkout(req: Request, deps: Deps): Promise<Response> {
  const user = await signedIn(req, deps);
  const a = await deps.rpc("open_account", { p_user: user.id }) as Account;
  if (a.plan === "plus" && a.customer) return Response.json({ url: await portal(deps, a.customer) });  // never two subscriptions
  const site = deps.env("SITE_URL");
  const session = await stripeFor(deps).checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: deps.env("STRIPE_PRICE"), quantity: 1 }],
    ...(a.customer ? { customer: a.customer, customer_update: { address: "auto" as const } } : { customer_email: user.email }),
    subscription_data: { metadata: { user_id: user.id } },
    automatic_tax: { enabled: deps.env("STRIPE_TAX") === "on" },
    success_url: `${site}/account/?paid=1`,
    cancel_url: `${site}/account/`,
  });
  return Response.json({ url: session.url });
}

/** Every message about a subscription does the same: ask Stripe how it stands now and store that. */
async function fromStripe(req: Request, deps: Deps): Promise<Response> {
  const stripe = stripeFor(deps);
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(await req.text(), req.headers.get("stripe-signature") ?? "",
      deps.env("STRIPE_WEBHOOK_SECRET"), undefined, Stripe.createSubtleCryptoProvider());
  } catch {
    throw new Refused(400, "bad_signature", "Not signed by Stripe.");
  }
  if (!event.type.startsWith("customer.subscription.")) return Response.json({ received: true });
  const sub = await stripe.subscriptions.retrieve((event.data.object as Stripe.Subscription).id);
  const user = sub.metadata.user_id, item = sub.items.data[0];
  if (!user || !item) return Response.json({ received: true });  // not one of ours
  const day = (s: number) => new Date(s * 1000).toISOString();
  const change = await deps.rpc("sync_subscription", {
    p_user: user,
    p_customer: typeof sub.customer === "string" ? sub.customer : sub.customer.id,
    p_subscription: sub.id,
    p_active: ["active", "trialing", "past_due"].includes(sub.status),
    p_start: day(item.current_period_start),
    p_end: day(item.current_period_end),
    p_cancels: sub.cancel_at_period_end || sub.cancel_at !== null,
  });
  if (change !== "same") track(deps, `subscription_${change}`, user);
  return Response.json({ received: true });
}

// ---- Model calls

/** Checks the key and sets HOLD_MICRO aside. */
async function admit(req: Request, deps: Deps): Promise<Account> {
  const licence = bearer(req);
  const a = await deps.rpc("hold", { p_licence: licence, p_micro: HOLD_MICRO }) as (Account & { ok: boolean; first: boolean; capped: boolean }) | null;
  if (!a) throw badKey();
  if (a.first) track(deps, "first_request", a.user_id, { plan: a.plan });
  if (a.capped) track(deps, "cap_reached", a.user_id, { plan: a.plan });
  if (!a.ok) {
    throw new Refused(402, "no_requests_left", a.plan === "plus"
      ? "You have used this month's requests. They come back when your plan renews."
      : "You have used your free requests. Get more at opendive.sh/account.");
  }
  return a;
}

async function upstream(deps: Deps, a: Account, path: string, init: RequestInit): Promise<Response> {
  const headers = { ...init.headers, authorization: `Bearer ${deps.env("DEEPSEEK_API_KEY")}` };
  const res = await deps.fetch(DEEPSEEK + path, { ...init, method: "POST", headers }).catch(() => null);
  if (res?.ok && res.body) return res;
  await res?.body?.cancel();
  await deps.rpc("settle", { p_user: a.user_id, p_micro: -HOLD_MICRO });
  console.error(`model server: ${res?.status ?? "no answer"} on ${path}`);
  throw new Refused(res?.status === 429 ? 429 : 502, "model_unavailable", "The model did not answer. Try again.");
}

async function chat(req: Request, deps: Deps): Promise<Response> {
  const text = await req.text();
  if (text.length > MAX_BODY) throw new Refused(413, "too_large", "This request is too large.");
  let asked: Record<string, unknown>;
  try {
    asked = JSON.parse(text);
  } catch {
    throw new Refused(400, "bad_request", "This request is not JSON.");
  }
  if (!Array.isArray(asked?.messages)) throw new Refused(400, "bad_request", "This request has no messages.");
  const a = await admit(req, deps);
  const body: Record<string, unknown> = Object.fromEntries(CHAT_FIELDS.filter((f) => f in asked).map((f) => [f, asked[f]]));
  body.model = MODEL;
  body.max_tokens = Math.min(Number(asked.max_tokens) || MAX_TOKENS, MAX_TOKENS);
  if (body.stream === true) body.stream_options = { include_usage: true };
  const res = await upstream(deps, a, "/chat/completions", { headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const settle = (u: Usage) => deps.rpc("settle", { p_user: a.user_id, p_micro: chatCost(u, deps.now()) - HOLD_MICRO });
  if (body.stream !== true) {
    const answer = await res.json();
    if (answer.usage) await settle(answer.usage);
    return Response.json(answer);
  }
  return new Response(res.body!.pipeThrough(watchUsage((u) => deps.later(settle(u)))), { headers: { "content-type": "text/event-stream" } });
}

/** Passes the stream on untouched and reports the usage in it. Settled when it is seen, not at the end: the app hangs up early.
 *  A stream that is cut before that costs what was set aside. */
function watchUsage(found: (u: Usage) => void): TransformStream<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>> {
  const decoder = new TextDecoder();
  let rest = "", done = false;
  return new TransformStream({
    transform(chunk, out) {
      out.enqueue(chunk);
      if (done) return;
      const lines = (rest + decoder.decode(chunk, { stream: true })).split("\n");
      rest = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data: {") || !line.includes('"usage"')) continue;
        try {
          const u = JSON.parse(line.slice(6)).usage;
          if (!u || done) continue;
          done = true;
          found(u);
        } catch { /* not a line we count */ }
      }
    },
  });
}

async function hear(req: Request, deps: Deps): Promise<Response> {
  if (Number(req.headers.get("content-length")) > MAX_BODY) throw new Refused(413, "too_large", "This recording is too long.");
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File) || file.size > MAX_BODY) throw new Refused(400, "bad_request", "There is no recording in this request.");
  const a = await admit(req, deps);
  const seconds = wavSeconds(new Uint8Array(await file.arrayBuffer()));
  const form = new FormData();
  form.set("file", file, "audio.wav");
  const res = await upstream(deps, a, "/v1/tools/asr", { body: form });
  const { text } = await res.json();
  await deps.rpc("settle", { p_user: a.user_id, p_micro: Math.ceil(seconds * ASR_MICRO_PER_SECOND) - HOLD_MICRO });
  return Response.json({ text });
}

// ---- PostHog

/** What happened, never what was asked: no email, no request text, no address. The person is a hash of a random id. */
function track(deps: Deps, event: string, user: string, properties: Record<string, unknown> = {}): void {
  const key = deps.env("POSTHOG_KEY");
  if (!key) return;
  deps.later((async () => {
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`opendive:${user}`)));
    const res = await deps.fetch("https://eu.i.posthog.com/i/v0/e/", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        api_key: key,
        event,
        distinct_id: Array.from(hash.slice(0, 16), (b) => b.toString(16).padStart(2, "0")).join(""),
        timestamp: deps.now().toISOString(),
        properties: { ...properties, $process_person_profile: false, $geoip_disable: true },
      }),
    });
    await res.body?.cancel();
  })().catch(() => console.error(`posthog: ${event} not sent`)));
}
