/**
 * /account/: sign in by an email link, the licence key, what is left, and the way to Stripe.
 * Supabase's sign-in is three plain requests, so its 100 KB library stays out.
 */
import { track } from './track';

const URL_BASE = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.PUBLIC_SUPABASE_KEY as string | undefined;
const SESSION = 'opendive.session';
/** Came for Plus: remembered over the email link, which opens a tab of its own. */
const WANTS_PLUS = 'opendive.wants-plus';
/** Stripe's message can come a moment after the person does. */
const PAID_TRIES = 10;

interface Session { access: string; refresh: string; ends: number }
interface Account { email: string; licence: string; plan: 'free' | 'plus'; limit: number; left: number; renews: string | null; cancels: boolean }

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const states = [...document.querySelectorAll<HTMLElement>('[data-state]')];
const show = (name: string) => states.forEach((el) => (el.hidden = el.dataset.state !== name));
const say = (text: string) => {
  $('notice').textContent = text;
  $('notice').hidden = !text;
};

async function auth(path: string, body: object): Promise<Response> {
  const res = await fetch(`${URL_BASE}/auth/v1/${path}`, {
    method: 'POST',
    headers: { apikey: KEY ?? '', 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(res.status === 429 ? 'Too many links. Wait a minute, then try again.' : 'That did not work. Try again.');
  return res;
}

const keep = (access: string, refresh: string, seconds: number): Session => {
  const session = { access, refresh, ends: Date.now() + seconds * 1000 };
  localStorage.setItem(SESSION, JSON.stringify(session));
  return session;
};

/** The session in this browser, renewed when it is about to end; null when signed out. */
async function session(): Promise<Session | null> {
  const kept = JSON.parse(localStorage.getItem(SESSION) ?? 'null') as Session | null;
  if (!kept || kept.ends > Date.now() + 60_000) return kept;
  try {
    const t = await (await auth('token?grant_type=refresh_token', { refresh_token: kept.refresh })).json();
    return keep(t.access_token, t.refresh_token, t.expires_in);
  } catch {
    localStorage.removeItem(SESSION);
    return null;
  }
}

async function plus<T>(method: string, path: string): Promise<T> {
  const s = await session();
  const res = s && (await fetch(`${URL_BASE}/functions/v1/plus${path}`, { method, headers: { authorization: `Bearer ${s.access}` } }));
  if (!res || res.status === 401) {
    localStorage.removeItem(SESSION);
    show('signin');
    throw new Error('Sign in again.');
  }
  const body = await res.json();
  if (!res.ok) throw new Error(body?.error?.message ?? 'That did not work. Try again.');
  return body as T;
}

function draw(a: Account): void {
  const isPlus = a.plan === 'plus';
  const date = a.renews && new Date(a.renews).toLocaleDateString('en', { day: 'numeric', month: 'long', year: 'numeric' });
  $('email').textContent = a.email;
  $<HTMLInputElement>('licence').value = a.licence;
  $('left').textContent = String(a.left);
  $('of').textContent = isPlus ? `of about ${a.limit} requests left this month` : `of ${a.limit} free requests left`;
  const bar = $<HTMLProgressElement>('bar');
  bar.max = a.limit;
  bar.value = a.left;
  $('plan').textContent = isPlus ? 'Plus' : 'Free';
  $('when').textContent = !isPlus ? '' : a.cancels ? `Ends on ${date}. No more payments.` : `Renews on ${date}.`;
  $('upgrade').hidden = isPlus;
  $('manage').hidden = !isPlus;
  show('account');
}

async function pay(): Promise<void> {
  const { url } = await plus<{ url: string }>('POST', '/checkout');
  track('checkout_started');
  location.assign(url);
}

async function load(): Promise<void> {
  const paid = new URLSearchParams(location.search).has('paid');
  let a = await plus<Account>('GET', '/account');
  for (let i = 0; paid && a.plan === 'free' && i < PAID_TRIES; i++) {
    say('Confirming your payment…');
    await new Promise((r) => setTimeout(r, 1000));
    a = await plus<Account>('GET', '/account');
  }
  draw(a);
  if (!paid) {
    const wants = localStorage.getItem(WANTS_PLUS);
    localStorage.removeItem(WANTS_PLUS);
    if (wants && a.plan === 'free') await pay();
    return;
  }
  say(a.plan === 'plus' ? 'You have Plus. Your key stays the same, so there is nothing to change in the app.' : 'Your payment is not confirmed yet. Reload this page in a minute.');
  history.replaceState(null, '', location.pathname);
}

/** Runs what a button does once at a time and says what went wrong. */
const on = (el: HTMLElement, event: string, work: () => Promise<void>) =>
  el.addEventListener(event, async (e) => {
    e.preventDefault();
    const button = el.matches('form') ? el.querySelector('button') : (el as HTMLButtonElement);
    if (!button || button.disabled) return;
    button.disabled = true;
    say('');
    try {
      await work();
    } catch (error) {
      say(error instanceof TypeError ? 'No connection. Try again.' : (error as Error).message);
    } finally {
      button.disabled = false;
    }
  });

const email = $<HTMLInputElement>('address');
const sendLink = async () => {
  await auth(`otp?redirect_to=${encodeURIComponent(location.origin + location.pathname)}`, { email: email.value.trim(), create_user: true });
  $('sent-to').textContent = email.value.trim();
  show('sent');
  track('signin_link_requested');
};
on($('signin'), 'submit', sendLink);
on($('again'), 'click', async () => {
  await sendLink();
  say('Sent again.');
});
on($('other'), 'click', async () => {
  show('signin');
  email.focus();
});
on($('copy'), 'click', async () => {
  const field = $<HTMLInputElement>('licence');
  field.select();
  try {
    await navigator.clipboard.writeText(field.value);
    $('copy').textContent = 'Copied';
  } catch {
    say('Your browser did not let us copy. The key is selected: press Command-C.');
  }
  track('licence_copied');
});
on($('upgrade'), 'click', pay);
on($('manage'), 'click', async () => {
  const { url } = await plus<{ url: string }>('POST', '/portal');
  track('portal_opened');
  location.assign(url);
});
on($('signout'), 'click', async () => {
  localStorage.removeItem(SESSION);
  show('signin');
});

async function start(): Promise<void> {
  if (!URL_BASE || !KEY) return show('closed');
  // The page's head took the tokens out of the address before anything else could read them.
  const back = new URLSearchParams(sessionStorage.getItem('opendive.link') ?? '');
  sessionStorage.removeItem('opendive.link');
  const access = back.get('access_token'), refresh = back.get('refresh_token');
  if (access && refresh) {
    keep(access, refresh, Number(back.get('expires_in')) || 3600);
    track('signin_completed');
  }
  if (new URLSearchParams(location.search).get('plan') === 'plus') {
    localStorage.setItem(WANTS_PLUS, '1');
    $('offer').textContent = 'Sign in to get Plus';
  }
  if (back.get('error')) say('That link has expired or was used already. Get a new one.');
  if (!localStorage.getItem(SESSION)) return show('signin');
  try {
    await load();
  } catch (error) {
    if ($('signin').hidden) show('failed');
    say(error instanceof TypeError ? 'No connection. Reload to try again.' : (error as Error).message);
  }
}
void start();
