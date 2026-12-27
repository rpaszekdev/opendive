/** `deno task dev`: the whole Plus flow on this Mac without any account. The key server and its database are the real ones;
 *  sign-in, the mail, Stripe's pages and the model are stand-ins (local.ts). The site: npm run dev, with
 *  PUBLIC_SUPABASE_URL=http://localhost:8790 PUBLIC_SUPABASE_KEY=dev. The mail it "sent" is at /dev/mail.
 *
 *  `STRIPE_PRICE=price_… deno task dev` uses the real Stripe sandbox through its command line, so no key is needed here:
 *  first `stripe switch` to the OpenDive sandbox. In live mode the command line refuses, and so does this. */
import { handle } from "./plus.ts";
import { database, deps, ENV, stripeMessage, subscription, world } from "./local.ts";

const db = await database(), w = world(), PORT = 8790, HERE = `http://localhost:${PORT}`;
w.at = new Date();
w.sub = {};
const cors = { "access-control-allow-origin": ENV.SITE_URL, "access-control-allow-headers": "*", vary: "origin" };
const day = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
let mail = "", payer = "";

const PRICE = Deno.env.get("STRIPE_PRICE");
const stripe = async (...args: string[]) => {
  const { stdout, stderr } = await new Deno.Command("stripe", { args, stdin: "null" }).output();
  return new TextDecoder().decode(stdout).trim() || `{"error":{"message":${JSON.stringify(new TextDecoder().decode(stderr).trim().slice(0, 300))}}}`;
};
const viaCli = async (url: string, init: RequestInit = {}) => {
  const { pathname, search } = new URL(url), post = init.method === "POST";
  const data = [...new URLSearchParams(post ? String(init.body ?? "") : search)].flatMap(([k, v]) => ["-d", `${k}=${v}`]);
  const version = new Headers(init.headers).get("stripe-version");
  const answer = JSON.parse(await stripe(post ? "post" : "get", pathname, ...data, ...(version ? ["-v", version] : [])));
  if (answer.livemode) throw new Error("this is live Stripe");
  if (answer.error) console.error("stripe:", answer.error.message);
  return Response.json(answer, { status: answer.error ? 400 : 200 });
};

const plus: typeof fetch = async (input, init) => {
  const url = String(input instanceof Request ? input.url : input);
  if (PRICE && url.startsWith("https://api.stripe.com/")) return await viaCli(url, init);
  if (url.includes("/checkout/sessions")) {
    payer = new URLSearchParams(String(init?.body)).get("subscription_data[metadata][user_id]") ?? "";
    return Response.json({ id: "cs_1", object: "checkout.session", url: `${HERE}/dev/pay` });
  }
  return await w.fetch(input, init);
};
const REAL: Record<string, string> = PRICE ? { STRIPE_PRICE: PRICE, STRIPE_TAX: "on", STRIPE_WEBHOOK_SECRET: await stripe("listen", "--print-secret") } : {};
const d = { ...deps(w, db.rpc), env: (n: string) => REAL[n] ?? ENV[n] ?? "", fetch: plus, now: () => new Date() };
if (PRICE) {
  const listen = new Deno.Command("stripe", { stdin: "null", stdout: "null", stderr: "null", args: ["listen", "--forward-to", `${HERE}/functions/v1/plus/stripe`,
    "--events", "customer.subscription.created,customer.subscription.updated,customer.subscription.deleted"] }).spawn();
  globalThis.addEventListener("unload", () => listen.kill());
}

Deno.addSignalListener("SIGINT", () => void db.stop().then(() => Deno.exit()));
Deno.addSignalListener("SIGTERM", () => void db.stop().then(() => Deno.exit()));
Deno.serve({ port: PORT, hostname: "localhost" }, async (req) => {
  const { pathname: path, searchParams } = new URL(req.url);
  if (path.startsWith("/functions/v1/plus")) return await handle(req, d);
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  switch (path) {
    case "/auth/v1/otp": {
      const { email } = await req.json();
      const id = crypto.randomUUID(), token = `dev-${crypto.randomUUID()}`;
      await db.sql(`insert into auth.users values ('${id}')`);
      w.people.set(token, { id, email });
      const link = `${searchParams.get("redirect_to")}#access_token=${token}&expires_in=3600&refresh_token=dev-refresh&token_type=bearer&type=magiclink`;
      mail = (await Deno.readTextFile(new URL("../../templates/sign-in.html", import.meta.url))).replaceAll("{{ .ConfirmationURL }}", link.replaceAll("&", "&amp;"));
      return Response.json({}, { headers: cors });
    }
    case "/dev/mail": return new Response(`<!doctype html><meta charset=utf-8><title>Mail</title>${mail}`, { headers: { "content-type": "text/html" } });
    case "/dev/pay":
      return new Response(`<!doctype html><meta charset=utf-8><title>Stand-in</title><p>Stripe's own payment page comes here.</p><a href="/dev/paid">Pay (stand-in)</a>`, { headers: { "content-type": "text/html" } });
    case "/dev/paid":
      w.sub = subscription(payer, {}, day(0), day(30));
      await handle(await stripeMessage(`${HERE}/functions/v1/plus`, "customer.subscription.created"), d);
      return Response.redirect(`${ENV.SITE_URL}/account/?paid=1`);
    case "/dev/events": return Response.json(w.events.map((e) => e.event));
    case "/dev/use":  // spend n requests of the account that asked last
      await db.sql(`update public.accounts set used_micro = ${Number(searchParams.get("n")) * 5000}`);
      return Response.json({});
  }
  return new Response("not found", { status: 404 });
});
