## team

Internal staff only. `AUDIENCE` is ALREADY `'team'` in `src/prompify-settings.ts`: the app opens on
the staff dashboard and the public pages (/support, /support/status) are switched off.
- Do not add public pages, sign-up or a customer area.
- Wording is for colleagues: use TERMS in `src/config/text.ts` such as request / Team / colleague
  when the description is an internal desk (IT, facilities, HR).

## customers

The public uses it. `AUDIENCE` is ALREADY `'customers'`: the app opens on the public "Submit a
request" page; staff use the staff area (footer link "Staff area").
- Make the public pages the front door: `TEXT.portal` in `src/config/text.ts` (welcome title and
  intro in the business's voice), `APP.supportEmail` for the contact line, `DEPARTMENTS` as the
  topics customers choose from.
- Keep the request number + email lookup; do not add login, sign-up or customer accounts.
- Known limitation to mention in your reply to the user: the "Check a request" page reads all
  requests in the browser, so it is not private yet; do not try to fix it in the app.

## both

Staff app plus the public pages. `AUDIENCE` is ALREADY `'both'`: the app opens on the staff
dashboard, the sidebar has "Customer portal", and /support and /support/status are on.
- Adapt the public pages as in `customers` (welcome text, contact email, topics), and the staff
  wording as in `team`.
- Same limitation: the public lookup is not private yet; mention it, do not fix it in the app.
