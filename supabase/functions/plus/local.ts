/** For tests and dev.ts: the real migration in a throwaway Postgres (initdb, postgres and psql on PATH), and stand-ins for
 *  Supabase sign-in, Stripe, DeepSeek and PostHog. Nothing here leaves this Mac and nothing is deployed from it. */
import type { Deps } from "./plus.ts";
import Stripe from "stripe";

const run = async (cmd: string, args: string[]) => {
  const out = await new Deno.Command(cmd, { args, env: { LC_ALL: "C" }, stdout: "piped", stderr: "piped" }).output();
  if (!out.success) throw new Error(new TextDecoder().decode(out.stderr));
  return new TextDecoder().decode(out.stdout).trim();
};

export async function database() {
  const dir = await Deno.makeTempDir({ prefix: "od-" });
  await run("initdb", ["-D", `${dir}/db`, "-U", "postgres", "--auth=trust", "--no-sync", "--locale=C", "-E", "UTF8"]);
  const server = new Deno.Command("postgres", {
    args: ["-D", `${dir}/db`, "-k", dir, "-c", "listen_addresses=", "-c", "fsync=off", "-c", "shared_buffers=16MB"],
    env: { LC_ALL: "C" },
    stdout: "null",
    stderr: "null",
  }).spawn();
  const sql = (q: string) => run("psql", ["-h", dir, "-U", "postgres", "-qAt", "-v", "ON_ERROR_STOP=1", "-c", q]);
  for (let i = 0; ; i++) {
    try {
      await sql("select 1");
      break;
    } catch (e) {
      if (i > 50) throw e;
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  await sql("create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create table auth.users (id uuid primary key)");
  const migrations = new URL("../../migrations/", import.meta.url);
  for (const f of [...Deno.readDirSync(migrations)].map((f) => f.name).sort()) await sql(await Deno.readTextFile(new URL(f, migrations)));
  const literal = (v: unknown) => v === null ? "null" : typeof v === "string" ? `'${v.replaceAll("'", "''")}'` : String(v);
  return {
    sql,
    async rpc(name: string, args: Record<string, unknown>) {
      const out = await sql(`set role service_role; select to_json(public.${name}(${Object.entries(args).map(([k, v]) => `${k} => ${literal(v)}`).join(", ")}))`);
      return out ? JSON.parse(out) : null;
    },
    async stop() {
      server.kill("SIGINT");
      await server.status;
      await Deno.remove(dir, { recursive: true });
    },
  };
}

export const ENV: Record<string, string> = {
  SITE_URL: "http://localhost:4321",
  SUPABASE_URL: "http://auth.local",
  SUPABASE_ANON_KEY: "anon",
  STRIPE_API_KEY: "stripe-stand-in",
  STRIPE_PRICE: "price_plus",
  STRIPE_WEBHOOK_SECRET: "webhook-stand-in",
  DEEPSEEK_API_KEY: "model-stand-in",
  POSTHOG_KEY: "posthog-stand-in",
};

interface World {
  at: Date;
  people: Map<string, { id: string; email: string }>;
  sub: Record<string, unknown> | null;
  usage: Record<string, number>;
  modelStatus: number;
  events: { event: string; distinct_id: string; properties: Record<string, unknown> }[];
  calls: { url: string; body: string; auth: string }[];
  work: Promise<unknown>[];
  fetch: typeof fetch;
}

/** The outside world. `sub` is what Stripe says about the one subscription; `usage` what the next model call costs. */
export function world(): World {
  const w: World = {
    at: new Date("2026-12-28T12:00:00Z"),  // a Monday, off-peak
    people: new Map(),
    sub: null,
    usage: { prompt_tokens: 6000, prompt_cache_hit_tokens: 0, completion_tokens: 200 },
    modelStatus: 200,
    events: [],
    calls: [],
    work: [],
    fetch: async (input, init = {}) => {
      const url = input instanceof Request ? input.url : String(input);
      const auth = new Headers(init.headers).get("authorization") ?? "";
      const body = typeof init.body === "string" ? init.body : "";
      w.calls.push({ url, body, auth });
      if (url.startsWith("http://auth.local/")) {
        const who = w.people.get(auth.replace("Bearer ", ""));
        return who ? Response.json(who) : Response.json({}, { status: 401 });
      }
      if (url.includes("posthog.com")) {
        w.events.push(JSON.parse(body));
        return Response.json({});
      }
      if (url.endsWith("/v1/checkout/sessions")) return Response.json({ id: "cs_1", object: "checkout.session", url: "https://checkout.stripe.test/pay" });
      if (url.endsWith("/v1/billing_portal/sessions")) return Response.json({ id: "bps_1", object: "billing_portal.session", url: "https://billing.stripe.test/manage" });
      if (url.includes("/v1/subscriptions/")) return Response.json(w.sub);
      if (url.startsWith("https://api.deepseek.com/")) {
        if (w.modelStatus !== 200) return Response.json({ error: { message: "secret detail" } }, { status: w.modelStatus });
        if (url.endsWith("/asr")) return Response.json({ text: "draw a cat" });
        if (!JSON.parse(body).stream) return Response.json({ choices: [{ message: { content: "ok" } }], usage: w.usage });
        const sse = [`data: {"choices":[{"delta":{"content":"done"}}],"usage":null}`, `data: ${JSON.stringify({ choices: [], usage: w.usage })}`, "data: [DONE]", ""].join("\n\n");
        const bytes = new TextEncoder().encode(sse);
        return new Response(new ReadableStream({  // cut in odd places, as networks do
          start(c) {
            for (let i = 0; i < bytes.length; i += 37) c.enqueue(bytes.slice(i, i + 37));
            c.close();
          },
        }));
      }
      throw new Error(`no stand-in for ${url}`);
    },
  };
  return w;
}

export const deps = (w: World, rpc: Deps["rpc"]): Deps => ({
  rpc, env: (n) => ENV[n] ?? "", fetch: w.fetch, now: () => w.at, later: (p) => void w.work.push(p),
});

export function subscription(user: string, over: Record<string, unknown> = {}, start = "2026-12-28", end = "2027-01-28") {
  const s = (d: string) => Date.parse(d) / 1000;
  return {
    id: "sub_1", object: "subscription", status: "active", customer: "cus_1", metadata: { user_id: user }, cancel_at_period_end: false, cancel_at: null,
    items: { data: [{ current_period_start: s(start), current_period_end: s(end) }] }, ...over,
  };
}

/** A message signed the way Stripe signs it. */
export async function stripeMessage(base: string, type: string, id = "sub_1", secret = ENV.STRIPE_WEBHOOK_SECRET) {
  const payload = JSON.stringify({ id: "evt_1", object: "event", type, data: { object: { id } } });
  const header = await new Stripe("stand-in").webhooks.generateTestHeaderStringAsync({ payload, secret });
  return new Request(`${base}/stripe`, { method: "POST", headers: { "stripe-signature": header }, body: payload });
}
