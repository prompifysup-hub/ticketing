/*
 * Who uses this app. Prompify sets this from the "Who uses it?" answer.
 *
 *  - 'team'      Staff only: the helpdesk opens on the staff dashboard; no public pages.
 *  - 'customers' Customer-facing: the app opens on the public support page (submit a request,
 *                check a request); staff work in the same app under "Staff area".
 *  - 'both'      Staff dashboard first, plus the public support pages at /support.
 *
 * There is no login yet: public pages are open to anyone with the link.
 */
export type Audience = 'team' | 'customers' | 'both';

export const AUDIENCE: Audience = 'team';

/** True when the public support pages are switched on. */
export const HAS_CUSTOMER_PORTAL = AUDIENCE !== 'team';
