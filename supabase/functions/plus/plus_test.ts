import assert from "node:assert/strict";
import { chatCost, handle, peak, wavSeconds } from "./plus.ts";
import { database, deps, stripeMessage, subscription, world } from "./local.ts";

const BASE = "http://plus.local/functions/v1/plus";
const ANN = "11111111-1111-4111-8111-111111111111", BOB = "22222222-2222-4222-8222-222222222222";

Deno.test("prices: off-peak is half, cached input is cheap, sound is timed by its size", () => {
  const u = { prompt_tokens: 1_000_000, prompt_cache_hit_tokens: 500_000, completion_tokens: 1_000_000 };
  assert.equal(chatCost(u, new Date("2026-12-28T02:00:00Z")), 3_000 + 150_000 + 1_200_000);
  assert.equal(chatCost(u, new Date("2026-12-28T12:00:00Z")), 676_500);
  assert.equal(peak(new Date("2026-12-27T02:00:00Z")), false); // a Sunday
  assert.equal(chatCost({}, new Date()), 0);
  const wav = new Uint8Array(32_000);
  new DataView(wav.buffer).setUint32(28, 32_000, true);
  assert.equal(wavSeconds(wav), 1);
  new DataView(wav.buffer).setUint32(28, 4_000_000_000, true); // a header that lies still pays
  assert.ok(wavSeconds(wav) > 0.3);
});

Deno.test("Plus, from the first visit to the last request", async (t) => {
  const db = await database();
  try {
    await db.sql(`insert into auth.users values ('${ANN}'), ('${BOB}')`);
    const w = world();
    w.people.set("ann-access-token", { id: ANN, email: "ann@example.com" });
    w.people.set("bob-access-token", { id: BOB, email: "bob@example.com" });
    const d = deps(w, db.rpc);
    const ask = (method: string, path: string, token = "", body?: unknown) =>
      handle(new Request(BASE + path, { method, headers: { authorization: `Bearer ${token}` }, body: body === undefined ? undefined : JSON.stringify(body) }), d);
    const settled = async () => { while (w.work.length) await w.work.shift(); };
    const events = async () => { await settled(); return w.events.map((e) => e.event); };
    const used = async (user = ANN) => Number(await db.sql(`select used_micro from public.accounts where user_id = '${user}'`));
    const chat = { model: "deepseek-v4-pro", messages: [{ role: "user", content: "hi" }], stream: true, max_tokens: 99_999, n: 50 };
    let licence = "";

    await t.step("signed out: nothing", async () => {
      for (const [m, p] of [["GET", "/account"], ["POST", "/checkout"], ["POST", "/portal"]]) assert.equal((await ask(m, p, "not-a-real-token")).status, 401, p);
      assert.equal((await ask("GET", "/account")).status, 401);
      assert.equal((await ask("GET", "/nothing")).status, 404);
    });

    await t.step("the first visit makes a free account with 20 requests", async () => {
      const a = await (await ask("GET", "/account", "ann-access-token")).json();
      licence = a.licence;
      assert.match(licence, /^od_[0-9a-f]{64}$/);
      assert.deepEqual({ ...a, licence: "" }, { email: "ann@example.com", licence: "", plan: "free", limit: 20, left: 20, renews: null, cancels: false });
      assert.equal((await (await ask("GET", "/account", "ann-access-token")).json()).licence, licence);
      assert.deepEqual(await events(), ["account_created"]);
    });

    await t.step("the app connects with the key, and only with the key", async () => {
      assert.equal((await ask("GET", "/licence", "od_" + "0".repeat(64))).status, 401);
      assert.equal((await ask("GET", "/licence", "ann-access-token")).status, 401);
      const res = await ask("GET", "/licence", licence);
      assert.deepEqual(await res.json(), { plan: "free", limit: 20, left: 20, renews: null, cancels: false });
      await ask("GET", "/licence", licence);
      assert.deepEqual(await events(), ["account_created", "app_connected"]);
    });

    await t.step("a request goes to our model with our key and costs what it cost", async () => {
      const res = await ask("POST", "/chat/completions", licence, chat);
      const text = await res.text();
      assert.ok(text.includes("done") && text.includes("[DONE]"));
      await settled();
      assert.equal(await used(), 1020); // (6000 * 0.3 + 200 * 1.2) / 2
      const sent = w.calls.findLast((c) => c.url.startsWith("https://api.deepseek.com"))!;
      assert.equal(sent.auth, "Bearer model-stand-in");
      const body = JSON.parse(sent.body);
      assert.deepEqual([body.model, body.max_tokens, body.n, body.stream_options], ["deepseek-flash", 4000, undefined, { include_usage: true }]);
      assert.ok(!sent.body.includes(licence));
      const plain = await (await ask("POST", "/chat/completions", licence, { ...chat, stream: false })).json();
      assert.equal(plain.choices[0].message.content, "ok");
      assert.equal(await used(), 2040);
    });

    await t.step("speech is counted by its length", async () => {
      const form = new FormData();
      form.set("file", new File([new Uint8Array(160_000)], "a.wav"));
      const res = await handle(new Request(BASE + "/v1/tools/asr", { method: "POST", headers: { authorization: `Bearer ${licence}` }, body: form }), d);
      assert.deepEqual(await res.json(), { text: "draw a cat" });
      assert.equal(await used(), 2040 + 323); // 10 s at 16 kB/s
    });

    await t.step("a model that fails costs nothing and tells nothing", async () => {
      const before = await used();
      w.modelStatus = 500;
      const res = await ask("POST", "/chat/completions", licence, chat);
      assert.equal(res.status, 502);
      assert.ok(!(await res.text()).includes("secret detail"));
      w.modelStatus = 200;
      assert.equal(await used(), before);
      assert.equal((await ask("POST", "/chat/completions", licence, { messages: "x" })).status, 400);
    });

    await t.step("at the cap it stops, also for many calls at once", async () => {
      await db.sql(`update public.accounts set used_micro = 100000 - 2 * 3000 where user_id = '${ANN}'`);
      const all = await Promise.all(Array.from({ length: 6 }, () => ask("POST", "/chat/completions", licence, chat)));
      assert.deepEqual(all.map((r) => r.status).sort(), [200, 200, 402, 402, 402, 402]);
      for (const r of all) await r.body?.cancel();
      await settled();
      await db.sql(`update public.accounts set used_micro = 100000 where user_id = '${ANN}'`);
      const res = await ask("POST", "/chat/completions", licence, chat);
      assert.equal(res.status, 402);
      assert.equal((await res.json()).error.code, "no_requests_left");
      assert.equal((await (await ask("GET", "/licence", licence)).json()).left, 0);
      assert.equal((await events()).filter((e) => e === "cap_reached").length, 1);
    });

    await t.step("checkout is a subscription for this person", async () => {
      assert.equal((await ask("POST", "/portal", "ann-access-token")).status, 409);
      assert.deepEqual(await (await ask("POST", "/checkout", "ann-access-token")).json(), { url: "https://checkout.stripe.test/pay" });
      const sent = new URLSearchParams(w.calls.findLast((c) => c.url.endsWith("/checkout/sessions"))!.body);
      assert.equal(sent.get("mode"), "subscription");
      assert.equal(sent.get("subscription_data[metadata][user_id]"), ANN);
      assert.equal(sent.get("customer_email"), "ann@example.com");
      assert.ok(![...sent.keys()].some((k) => k.startsWith("payment_method_types")));
    });

    await t.step("only Stripe can say that somebody paid", async () => {
      w.sub = subscription(ANN);
      assert.equal((await handle(await stripeMessage(BASE, "customer.subscription.created", "sub_1", "guessed"), d)).status, 400);
      assert.equal((await ask("POST", "/stripe", "", { type: "customer.subscription.created" })).status, 400);
      assert.equal((await (await ask("GET", "/licence", licence)).json()).plan, "free");
    });

    await t.step("paid: 300 requests, the same key, once however often Stripe says it", async () => {
      for (const type of ["customer.subscription.created", "customer.subscription.updated", "invoice.paid"]) {
        assert.equal((await handle(await stripeMessage(BASE, type), d)).status, 200);
      }
      const a = await (await ask("GET", "/licence", licence)).json();
      assert.deepEqual([a.plan, a.limit, a.left, a.renews.slice(0, 10)], ["plus", 300, 300, "2027-01-28"]);
      assert.equal((await events()).filter((e) => e === "subscription_started").length, 1);
      const res = await ask("POST", "/chat/completions", licence, chat);
      assert.equal(res.status, 200);
      await res.text();
      await settled();
      assert.equal(await used(), 1020);
      assert.equal((await (await ask("POST", "/checkout", "ann-access-token")).json()).url, "https://billing.stripe.test/manage"); // not a second one
    });

    await t.step("renewed: the count starts again", async () => {
      w.sub = subscription(ANN, {}, "2027-01-28", "2027-02-28");
      await handle(await stripeMessage(BASE, "customer.subscription.updated"), d);
      assert.equal(await used(), 0);
    });

    await t.step("cancelled: Plus until the end, then free; an old subscription changes nothing", async () => {
      w.sub = subscription(ANN, { cancel_at_period_end: true }, "2027-01-28", "2027-02-28");
      await handle(await stripeMessage(BASE, "customer.subscription.updated"), d);
      const a = await (await ask("GET", "/account", "ann-access-token")).json();
      assert.deepEqual([a.plan, a.cancels], ["plus", true]);
      w.sub = subscription(ANN, { id: "sub_old", status: "canceled" });
      await handle(await stripeMessage(BASE, "customer.subscription.deleted", "sub_old"), d);
      assert.equal((await (await ask("GET", "/licence", licence)).json()).plan, "plus");
      w.sub = subscription(ANN, { status: "canceled" }, "2027-01-28", "2027-02-28");
      await handle(await stripeMessage(BASE, "customer.subscription.deleted"), d);
      assert.deepEqual([(await (await ask("GET", "/licence", licence)).json()).plan, (await events()).at(-1)], ["free", "subscription_ended"]);
    });

    await t.step("a period that is long over is free, even if Stripe's message never came", async () => {
      await db.rpc("sync_subscription", { p_user: BOB, p_customer: "cus_2", p_subscription: "sub_2", p_active: true, p_start: "2020-01-01", p_end: "2020-02-01", p_cancels: false });
      assert.equal((await (await ask("GET", "/account", "bob-access-token")).json()).plan, "free");
    });

    await t.step("PostHog hears what happened, not who or what", async () => {
      await settled();
      const all = JSON.stringify(w.events);
      for (const secret of [ANN, BOB, "example.com", licence, "\"hi\""]) assert.ok(!all.includes(secret), secret);
      assert.ok(w.events.every((e) => e.properties.$process_person_profile === false && e.properties.$geoip_disable === true));
      assert.equal(new Set(w.events.map((e) => e.distinct_id)).size, 1); // all of them Ann's, under one id
    });

    await t.step("the table and its functions are closed to the browser", async () => {
      for (const role of ["anon", "authenticated"]) {
        await assert.rejects(db.sql(`set role ${role}; select * from public.accounts`), /permission denied/);
        await assert.rejects(db.sql(`set role ${role}; select public.open_account('${BOB}')`), /permission denied/);
      }
    });
  } finally {
    await db.stop();
  }
});
