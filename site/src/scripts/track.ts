/**
 * Named events for PostHog (components/site/PostHog.astro loads it). What was done, never by whom:
 * no email, no licence key, no text from the page.
 *
 *   get_opendive_clicked   a link to the repository {place, page}
 *   plan_clicked           a button on /pricing/ {plan}
 *   signin_link_requested, signin_completed, licence_copied, checkout_started, portal_opened   on /account/
 *
 * The key server sends the rest: account_created, app_connected, first_request, cap_reached, subscription_*.
 */
import { REPO_URL } from '../config';

declare global {
  interface Window {
    posthog?: { capture: (event: string, properties?: object, options?: object) => void };
  }
}

/** PostHog starts only once the page is idle, so an early event waits for it. */
const LOAD_WAIT_MS = 2500;

export function track(event: string, properties: Record<string, string> = {}): void {
  // Sent at once and by beacon: most of these happen right before the page is left.
  const send = () => window.posthog?.capture(event, properties, { send_instantly: true, transport: 'sendBeacon' });
  if (window.posthog) send();
  else setTimeout(send, LOAD_WAIT_MS);
}

document.addEventListener('click', (event) => {
  const link = event.target instanceof Element ? event.target.closest('a') : null;
  if (!link) return;
  if (link.dataset.plan) track('plan_clicked', { plan: link.dataset.plan });
  else if (link.href.startsWith(REPO_URL)) {
    const place = link.closest('header, footer')?.tagName.toLowerCase() ?? 'page';
    track('get_opendive_clicked', { place, page: location.pathname });
  }
});
