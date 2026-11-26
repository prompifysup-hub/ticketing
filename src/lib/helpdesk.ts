/*
 * Helpdesk helpers: badge colours and labels for statuses and priorities, dates, ticket numbers.
 * The values themselves (lists, names, wording) are placeholders in src/config/.
 */
import { LOCALE, PRIORITIES, STATUSES, type Choice, type Tone } from '@/config/app';
import { TEXT } from '@/config/text';

/** Badge classes per colour role (theme classes only). */
const TONE_CLASSES: Record<Tone, string> = {
  success: 'bg-success/15 text-success',
  warning: 'bg-warning/15 text-warning',
  destructive: 'bg-destructive/15 text-destructive',
  primary: 'bg-primary/15 text-primary',
  accent: 'bg-accent text-accent-foreground',
  muted: 'bg-muted text-foreground/80',
};

const find = (list: Choice[], value: string) => list.find((c) => c.value === value);

/** Label of a stored status / priority (falls back to the stored value). */
export const statusLabel = (value: string) => find(STATUSES, value)?.label ?? value;
export const priorityLabel = (value: string) => find(PRIORITIES, value)?.label ?? value;

/** Badge classes of a stored status / priority. */
export const statusClass = (value: string) => TONE_CLASSES[find(STATUSES, value)?.tone ?? 'muted'];
export const priorityClass = (value: string) => TONE_CLASSES[find(PRIORITIES, value)?.tone ?? 'muted'];

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('') || '?';

export function timeAgo(value?: string) {
  if (!value) return '';
  const seconds = Math.round((Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 60) return TEXT.time.justNow;
  const units: [number, string][] = [
    [60 * 60 * 24 * 365, 'year'],
    [60 * 60 * 24 * 30, 'month'],
    [60 * 60 * 24 * 7, 'week'],
    [60 * 60 * 24, 'day'],
    [60 * 60, 'hour'],
    [60, 'minute'],
  ];
  for (const [size, unit] of units) {
    if (seconds >= size) return TEXT.time.ago(Math.floor(seconds / size), unit);
  }
  return '';
}

/** Long date, e.g. "November 25, 2026". */
export const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString(LOCALE, { month: 'long', day: 'numeric', year: 'numeric' }) : '';

/** Short date, e.g. "11/25/2026". */
export const formatShortDate = (value?: string) => (value ? new Date(value).toLocaleDateString(LOCALE) : '');

/** Number of messages per ticket id. */
export function countByTicket(messages: { ticket_id: string }[]) {
  const counts: Record<string, number> = {};
  for (const m of messages) counts[m.ticket_id] = (counts[m.ticket_id] ?? 0) + 1;
  return counts;
}

/** Newest first. */
export const byNewest = (a: { created_at?: string }, b: { created_at?: string }) =>
  (b.created_at ?? '').localeCompare(a.created_at ?? '');

/** Short, readable ticket number derived from the row id. */
export const ticketNumber = (id: string) => id.replace(/-/g, '').slice(0, 6).toUpperCase();
