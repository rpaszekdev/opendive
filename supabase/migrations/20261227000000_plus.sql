-- OpenDive Plus: one row per person. Money is counted in micro-dollars of what the models cost us.
-- Only the key server (service role) reads or writes this; the site and the app go through it.
create table public.accounts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- ponytail: kept readable so the account page can show it again; it buys at most one month's requests. Hash it if keys ever do more.
  licence text not null unique
    default 'od_' || replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''),
  plan text not null default 'free' check (plan in ('free', 'plus')),
  used_micro bigint not null default 0 check (used_micro >= 0),
  period_start timestamptz,
  period_end timestamptz,
  cancels boolean not null default false,
  stripe_customer text unique,
  stripe_subscription text unique,
  connected_at timestamptz,
  first_request_at timestamptz,
  capped_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.accounts enable row level security;  -- and no policy: nobody but the service role
revoke all on public.accounts from anon, authenticated;

-- What a plan may cost. 5000 micro-dollars is one request at DeepSeek's peak price: 20 free, 300 in Plus.
create function public.cap_micro(a public.accounts) returns bigint
language sql stable set search_path = '' as $$
  -- three days past the end for a late renewal message from Stripe, then it is a free account again
  select case when a.plan = 'plus' and a.period_end > now() - interval '3 days' then 1500000 else 100000 end
$$;

create function public.account_json(a public.accounts) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'user_id', a.user_id, 'licence', a.licence, 'used_micro', a.used_micro, 'cap_micro', public.cap_micro(a),
    'plan', case when public.cap_micro(a) > 100000 then 'plus' else 'free' end,
    'period_end', a.period_end, 'cancels', a.cancels, 'customer', a.stripe_customer)
$$;

-- The account page: the row is made on the first visit.
create function public.open_account(p_user uuid) returns jsonb
language plpgsql set search_path = '' as $$
declare a public.accounts; made integer;
begin
  insert into public.accounts (user_id) values (p_user) on conflict do nothing;
  get diagnostics made = row_count;
  select * into a from public.accounts where user_id = p_user;
  return public.account_json(a) || jsonb_build_object('created', made = 1);
end $$;

-- The app checks its key. `connected` is true the first time.
create function public.check_licence(p_licence text) returns jsonb
language plpgsql set search_path = '' as $$
declare a public.accounts; first boolean;
begin
  select * into a from public.accounts where licence = p_licence for update;
  if not found then return null; end if;
  first := a.connected_at is null;
  if first then update public.accounts set connected_at = now() where user_id = a.user_id; end if;
  return public.account_json(a) || jsonb_build_object('connected', first);
end $$;

-- Before a model call: set its likely cost aside, in one step, so calls at the same time cannot pass the cap together.
create function public.hold(p_licence text, p_micro bigint) returns jsonb
language plpgsql set search_path = '' as $$
declare a public.accounts; ok boolean; first boolean; capped boolean;
begin
  select * into a from public.accounts where licence = p_licence for update;
  if not found then return null; end if;
  ok := a.used_micro + p_micro <= public.cap_micro(a);
  first := ok and a.first_request_at is null;
  capped := not ok and a.capped_at is null;
  update public.accounts set
    used_micro = used_micro + case when ok then p_micro else 0 end,
    first_request_at = case when first then now() else first_request_at end,
    capped_at = case when capped then now() else capped_at end
  where user_id = a.user_id;
  return public.account_json(a) || jsonb_build_object('ok', ok, 'first', first, 'capped', capped);
end $$;

-- After it: the difference to what it really cost.
create function public.settle(p_user uuid, p_micro bigint) returns void
language sql set search_path = '' as $$
  update public.accounts set used_micro = greatest(0, used_micro + p_micro) where user_id = p_user
$$;

-- What Stripe says about a subscription now. Safe to run twice and in any order. Returns what changed.
create function public.sync_subscription(
  p_user uuid, p_customer text, p_subscription text, p_active boolean, p_start timestamptz, p_end timestamptz, p_cancels boolean
) returns text
language plpgsql set search_path = '' as $$
declare a public.accounts;
begin
  insert into public.accounts (user_id) values (p_user) on conflict do nothing;
  select * into a from public.accounts where user_id = p_user for update;
  if p_active then
    update public.accounts set
      plan = 'plus', stripe_customer = p_customer, stripe_subscription = p_subscription,
      period_start = p_start, period_end = p_end, cancels = p_cancels,
      used_micro = case when a.plan = 'free' or a.period_start is distinct from p_start then 0 else a.used_micro end,
      capped_at = case when a.plan = 'free' or a.period_start is distinct from p_start then null else a.capped_at end
    where user_id = p_user;
    return case when a.plan = 'free' then 'started' when a.period_start is distinct from p_start then 'renewed' else 'same' end;
  end if;
  -- An old subscription that ends says nothing about the one that is paid for now.
  if a.plan = 'free' or a.stripe_subscription is distinct from p_subscription then return 'same'; end if;
  update public.accounts set plan = 'free', cancels = false where user_id = p_user;
  return 'ended';
end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on all functions in schema public to service_role;
grant select, insert, update on public.accounts to service_role;
