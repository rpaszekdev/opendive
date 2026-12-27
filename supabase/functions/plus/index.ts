import { handle } from "./plus.ts";

declare const EdgeRuntime: { waitUntil(work: Promise<unknown>): void };

const env = (name: string) => Deno.env.get(name) ?? "";

async function rpc(name: string, args: Record<string, unknown>): Promise<unknown> {
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  const res = await fetch(`${env("SUPABASE_URL")}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: key, authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify(args),
  });
  if (!res.ok) throw new Error(`database: ${res.status} on ${name}`);
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

Deno.serve((req) => handle(req, { rpc, env, fetch, now: () => new Date(), later: (work) => EdgeRuntime.waitUntil(work) }));
