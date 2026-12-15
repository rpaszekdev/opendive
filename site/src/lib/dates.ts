import { LOCALE } from '../config';

/** 2026-12-15 */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

const humanFormat = new Intl.DateTimeFormat(LOCALE, {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});

/** December 15, 2026 */
export function humanDate(date: Date): string {
  return humanFormat.format(date);
}
