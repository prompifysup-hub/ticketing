/*
 * APP CONFIG — the placeholders for this business. Prompify (or the AI, from the user's description)
 * replaces these values; every screen reads them from here. The defaults keep the app working.
 *
 * Wording lives in src/config/text.ts, colours and the look in src/theme.css, and who uses the app
 * in src/prompify-settings.ts.
 */

/** Identity: shown in the header, the public pages and the browser tab. */
export const APP = {
  name: 'Support Desk',
  tagline: 'Customer support',
  /** Browser-tab description (index.html meta description is updated from this at start-up). */
  description: 'Support ticket system with a ticket queue, conversations and a dashboard',
  company: 'Your Company',
  /** Shown on the public pages as a fallback contact; leave empty to hide it. */
  supportEmail: 'support@example.com',
};

/** Language / region for dates (e.g. 'en', 'en-GB', 'de', 'fr'). */
export const LOCALE = 'en';

/** The signed-in agent (there is no login yet, so the staff app always acts as this person). */
export const AGENT = {
  name: 'John Doe',
  email: 'john@example.com',
};

/**
 * Colour role of a badge, from src/theme.css: success (green-ish), warning, destructive,
 * primary, accent or muted (neutral).
 */
export type Tone = 'success' | 'warning' | 'destructive' | 'primary' | 'accent' | 'muted';

export interface Choice {
  /** Stored in the database. Never change the value of an existing choice; add new ones instead. */
  value: string;
  /** Shown on screen. Safe to change. */
  label: string;
  tone: Tone;
}

/**
 * Ticket statuses. The three values open / pending / closed drive the rules (see STATUS below and
 * .bolt/SPEC.md §4), so keep them; labels and tones can change, and extra statuses can be added.
 */
export const STATUSES: Choice[] = [
  { value: 'open', label: 'Open', tone: 'success' },
  { value: 'pending', label: 'Pending', tone: 'warning' },
  { value: 'closed', label: 'Closed', tone: 'destructive' },
];

/** The status values the rules use. */
export const STATUS = { open: 'open', pending: 'pending', closed: 'closed' } as const;

export const PRIORITIES: Choice[] = [
  { value: 'low', label: 'Low', tone: 'muted' },
  { value: 'medium', label: 'Medium', tone: 'primary' },
  { value: 'high', label: 'High', tone: 'accent' },
];

/** Priority of a new staff ticket (preselected) and of every public request. */
export const DEFAULT_PRIORITY = 'medium';

/** Who handles a ticket (shown as "Department" for staff and "Topic" on the public form). */
export const DEPARTMENTS: string[] = ['Technical Support', 'Billing', 'General Inquiry'];

/** Dashboard date ranges (days; 0 = all time) and the one selected first. */
export const DASHBOARD_RANGES = [7, 30, 90, 0];
export const DEFAULT_RANGE_DAYS = 30;

/** How many items the dashboard's Recent Activity and Pending lists show. */
export const DASHBOARD_LIST_SIZE = 5;
