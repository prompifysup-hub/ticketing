/*
 * Helpdesk settings: the app name, the signed-in agent, and the allowed statuses,
 * priorities and departments with their colours. Change these to fit the business.
 */

export const APP_NAME = 'Support Desk';

export const CURRENT_USER = {
  name: 'John Doe',
  initials: 'JD',
  email: 'john@example.com',
};

export const STATUSES = ['open', 'pending', 'closed'];
export const PRIORITIES = ['low', 'medium', 'high'];
export const DEPARTMENTS = ['Technical Support', 'Billing', 'General Inquiry'];

const STATUS_CLASSES: Record<string, string> = {
  open: 'bg-success/15 text-success',
  pending: 'bg-warning/15 text-warning',
  closed: 'bg-destructive/15 text-destructive',
};

const PRIORITY_CLASSES: Record<string, string> = {
  low: 'bg-muted text-foreground/80',
  medium: 'bg-primary/15 text-primary',
  high: 'bg-accent/15 text-accent',
};

export const statusClass = (status: string) => STATUS_CLASSES[status] ?? 'bg-muted text-foreground/80';
export const priorityClass = (priority: string) => PRIORITY_CLASSES[priority] ?? 'bg-muted text-foreground/80';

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
  if (seconds < 60) return 'just now';
  const units: [number, string][] = [
    [60 * 60 * 24 * 365, 'year'],
    [60 * 60 * 24 * 30, 'month'],
    [60 * 60 * 24 * 7, 'week'],
    [60 * 60 * 24, 'day'],
    [60 * 60, 'hour'],
    [60, 'minute'],
  ];
  for (const [size, unit] of units) {
    if (seconds >= size) {
      const n = Math.floor(seconds / size);
      return `${n} ${unit}${n === 1 ? '' : 's'} ago`;
    }
  }
  return '';
}

export const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' }) : '';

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
