## description

The user's description is the main spec. This helpdesk already works end to end; adapt it in the
order below and change code only when a placeholder cannot express what the user asked for.

### 1. Read the description for these signals

| The user says… | Change |
|---|---|
| The business / team / product name | `APP.name`, `APP.tagline`, `APP.description`, `APP.company` (src/config/app.ts) |
| A contact address, a country or language | `APP.supportEmail`; `LOCALE` (e.g. 'en-GB', 'de') |
| What they call tickets ("requests", "cases", "issues", "jobs") | `TERMS` in src/config/text.ts (ticket / tickets / Ticket / Tickets, and request / Request for the public pages) |
| Who handles work ("IT, Facilities, HR", "Billing and Shipping") | `DEPARTMENTS`; and `TERMS.Department` if they say "team" or "queue" |
| What they call customers ("employees", "guests", "members") | `TERMS.customer` / `TERMS.Customer` |
| How work moves ("waiting for parts", "on hold", "resolved") | Relabel statuses (`label`), or add a status (value + label + tone) — see recipe D |
| How urgent things are ("urgent", "P1–P3") | Relabel or add priorities (value + label + tone) |
| What they track per ticket (order number, asset tag, room, product, device) | 2–3 `ticket_fields` sample rows in the data action — NOT new columns (the business manages them in Settings) |
| A person's name for the agent | `AGENT.name`, `AGENT.email` |
| A feature this template has (search, custom fields, dashboard, public form, status tabs) | Nothing to build: adapt its wording and data only |
| A feature it lacks | Use the recipes below |

Sample data (the data action) must match the business: realistic subjects, requester names,
departments from `DEPARTMENTS`, statuses and priorities from their `value`s, 1–3 messages per ticket.

### 2. Order of work
1. src/config/app.ts — identity, locale, agent, lists.
2. src/config/text.ts — TERMS first, then single lines that still read wrong.
3. The data action — tables (below), sample rows, 2–3 custom fields.
4. Only then code, for missing features, following the recipes.

### 3. Never change (the stable core)
- `src/lib/data.ts` (the only way to read and write data) and `src/lib/demo-data.ts`.
- The three tables and their existing columns (you may ADD columns and tables, never rename or
  remove), `ticket_fields` as the custom-field mechanism.
- The status `value`s open / pending / closed and the rules: staff reply open → pending; customer
  reply → open; new ticket open. Code uses `STATUS.open` etc. — never compare to a label.
- The existing routes, pages and buttons (they are tested); the sidebar + header layout.
- `src/prompify-settings.ts` and `src/theme.css` values (Prompify set them from the wizard).
- Components use the shared pieces — Button, Card, Badge, FormControls (Input, Select, Textarea,
  Label, Field), Layout / PortalLayout — never a raw styled `<input>`, `<select>` or `<textarea>`.
- No wording in components (add it to src/config/text.ts); no raw colours (see colours.md).
- No login, sign-up, payments or new UI libraries.

### 4. Recipes for missing features

**A. A new list page backed by a new table** (canned replies, customers, assets, knowledge articles)
1. Add the table to the data action (transactional), with sample rows.
2. Add its row type to src/types/index.ts.
3. Create src/pages/<Name>.tsx modelled on src/pages/Settings.tsx (list + add / edit / delete form
   with `useTable('<table>')`, `confirm()` before delete, validation messages).
4. Add its wording to src/config/text.ts (a new section), a route in src/App.tsx, and a sidebar
   item in `navigation` in src/components/Layout.tsx (lucide-react icon).

**B. Assigning tickets to agents**
1. Table `agents` (name text NOT NULL, email text) with 3–5 sample rows; `tickets.assignee_id uuid
   references agents.id` (leave null in sample rows).
2. src/types: `assignee_id?: string | null` on Ticket; an Agent type.
3. Ticket page: a `Select` next to Status / Priority ("Unassigned" + agents) that saves on change.
4. Queue: an assignee filter or an "Assigned to me" tab (match `AGENT.email`); show the assignee on
   ticket cards in TicketList.tsx. Optional: an Agents page via recipe A.

**C. A field that needs logic** (due date / SLA, category that drives a rule)
1. Add a real column (e.g. `due_at timestamptz`), the type, an input in TicketForm.tsx (staff
   variant), a display + editor on the ticket page, and the logic (e.g. an "Overdue" badge when
   `due_at` is past and status is not closed; an "Overdue" tab in TicketQueue.tsx).
2. Plain data the business only records stays a custom field (Settings), not a column.

**D. A new status**
1. Add `{ value, label, tone }` to `STATUSES` in src/config/app.ts. It appears in the tabs, the
   ticket page and badges automatically.
2. Only if the user describes a rule for it (e.g. "resolved tickets close after a customer
   confirms"), add that rule where the existing rules live (ticket page reply / portal reply) using
   `STATUS` constants; add the value to `STATUS`.

**E. Renaming the product everywhere** — TERMS + APP only; never edit wording inside components.

**F. Dashboard numbers the user asks for** (e.g. tickets per department, average replies) — add a
StatsCard or a Card list in src/pages/Dashboard.tsx computed from the loaded rows; respect the
date range (`inRange`).

### 5. Before finishing
- Every new button and form works end to end (create, edit, delete, validation, empty state).
- New tables are in the data action; sample rows use valid values.
- No raw colours, no wording in components, only the shared UI pieces.
- Mention any known limitation that applies (public pages are not private yet).
