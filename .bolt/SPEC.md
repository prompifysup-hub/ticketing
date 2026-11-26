# Helpdesk template — function spec

The reference for what this template does, screen by screen, button by button. Every change to the
template must keep this spec true, and the test checklist at the end must pass before a change is
pushed. Kept in `.bolt/`, which Prompify does not import into the user's project (no token cost).

How each wizard answer changes the template (what Prompify applies itself, and what the AI is
told to do) is in `.bolt/wizard/` — see its README.

Based on Ticketfy by Pymmdrza (MIT). React 18 + Vite + TypeScript + Tailwind 3 + lucide-react +
react-router 6. No other UI library.

---

## 1. Who uses it

| Role | Where | Signs in? |
|---|---|---|
| **Agent** (staff) | The staff app: Dashboard, Tickets, New Ticket, Settings | No login. The app starts signed in as `AGENT` (src/config/app.ts). |
| **Customer** | Public pages /support and /support/status (only when `AUDIENCE` is `'customers'` or `'both'`) | No login. Identifies a request by request number + email. |

`AUDIENCE` (src/prompify-settings.ts, set by Prompify from the wizard's "Who uses it?"):

| Value | App opens on | Public pages | Staff sidebar shows "Customer portal" |
|---|---|---|---|
| `'team'` (default) | /dashboard | off (their routes do not exist) | no |
| `'customers'` | /support | on | yes |
| `'both'` | /dashboard | on | yes |

---

## 2. Screens

Any unknown address redirects to the opening page above.

### 2.1 Staff frame (src/components/Layout.tsx)
- **Top bar:** menu button (collapses the sidebar to icons, and back), `APP.name`, the agent's
  initials and name (display only).
- **Sidebar:** Dashboard (/dashboard), Tickets (/tickets; also highlighted on a ticket page),
  New Ticket (/tickets/new), Settings (/settings), Customer portal (/support, only when public
  pages are on). The current page is highlighted in the primary colour.

### 2.2 Dashboard — /dashboard (src/pages/Dashboard.tsx)
- **Date range** dropdown: Last 7 days, Last 30 days (default), Last 90 days, All time. Filters
  tickets by `created_at`.
- **Four stats** over the tickets in range: Total Tickets; Open Tickets (status open); Pending
  (status pending); Resolution Rate (%) = closed ÷ total × 100, rounded (0 when no tickets).
- **Recent Activity:** the 5 newest replies of all time (not range-filtered): "<author> replied on
  “<ticket subject>”" + how long ago. Clicking one opens that ticket. Empty: "No replies yet."
- **Pending Tickets:** the 5 newest pending tickets in range, as ticket cards (see 2.3). Empty:
  "No pending tickets."

### 2.3 Tickets — /tickets (src/pages/TicketQueue.tsx)
- **New Ticket** button → /tickets/new.
- **Status tabs:** All, then one per status in `STATUSES` (Open, Pending, Closed), each with its
  count of all tickets. The tab is kept in the address (`/tickets?status=open`), so it can be
  linked to and survives a reload.
- **Search** (case-insensitive, contains): subject, description, requester name, requester email,
  department, and every custom field value. Replies are not searched.
- **List** (src/components/TicketList.tsx): newest first. Each card: subject, first two lines of
  the description, priority badge, status badge, created date, reply count, department, requester
  name. Clicking a card opens the ticket. Empty: "No tickets match your search." when searching,
  otherwise "No tickets here yet."
- Header shows "<n> tickets" for the current tab + search ("Loading…" while loading).

### 2.4 New Ticket — /tickets/new (src/pages/NewTicket.tsx, form in src/components/TicketForm.tsx, variant `staff`)
- Fields: Customer name, Customer email (both optional), Subject (required), Department (from
  `DEPARTMENTS`, default the first), Priority (from `PRIORITIES`, default `DEFAULT_PRIORITY` = medium), Description
  (required), then every custom field in Settings order (all optional).
- **Submit Ticket** → creates the ticket with status open → opens its ticket page. While saving the
  button reads "Submitting…". A save error is shown under the form and the form keeps its values.

### 2.5 Ticket page — /tickets/:id (src/pages/TicketDetails.tsx)
- **Back link** "All tickets" → /tickets.
- **Header:** subject; "Ticket #<number> · Created on <date> · <department> · <requester email>";
  priority and status badges.
- **Status** dropdown and **Priority** dropdown: save immediately on change.
- **Delete** button: asks "Delete this ticket and its conversation?"; on OK deletes the ticket's
  replies, then the ticket, then goes to /tickets.
- **Custom fields** card (only when the business has custom fields): one input per field. Dropdown
  and date values save on change; text and number values save when leaving the box. Saved into
  `custom_fields[<field id>]`.
- **Conversation:** first the original request (author = requester name, or "Customer"; body =
  description), then the replies, oldest first. Staff replies have a "Staff" tag and a primary
  avatar; customer replies an accent avatar.
- **Reply** box + **Send Reply** (disabled while empty or sending): adds a staff reply authored by
  `AGENT.name`. **Rule:** if the ticket was open it becomes pending.
- Unknown id: "Ticket not found." + "Back to tickets" ("Loading…" while loading).

### 2.6 Settings — /settings (src/pages/Settings.tsx)
Manages the custom ticket fields (table `ticket_fields`).
- **List** of fields in order: name, type (Text, Number, Date, Dropdown) and, for dropdowns, the
  choices. Per field: **Move up**, **Move down** (disabled at the ends; swap positions with the
  neighbour), **Edit** (loads it into the form below), **Delete** (asks "Delete the field
  “<name>”? Values already entered on tickets are no longer shown."). Empty: "No custom fields yet."
- **Form** "Add a field" / "Edit field": Field name, Type, and for Dropdown "Choices (separated by
  commas)". **Add field** / **Save field**; **Cancel** while editing.
  - Validation: empty name → "Give the field a name."; dropdown without choices → "Add at least one
    choice, separated by commas."
  - A new field goes last (position = highest + 1).
- Fields appear on both ticket forms, on the ticket page and in search.

### 2.7 Public: Submit a request — /support (src/pages/portal/SubmitRequest.tsx, form variant `public`)
- Frame (src/components/PortalLayout.tsx): `APP.name`, tabs "Submit a request" / "Check a
  request", footer link "Staff area" → /dashboard.
- Fields: Your name, Email, Subject, Details (all required), Topic (= department), custom fields.
  No priority.
- **Send request** → creates an open, medium-priority ticket → confirmation "Thanks, we have your
  request" with the request number, **Check this request** (→ /support/status?number=…) and
  **Submit another**.

### 2.8 Public: Check a request — /support/status (src/pages/portal/CheckRequest.tsx)
- Request number (pre-filled from `?number=`; a leading "#" and letter case are ignored) + Email
  (case-insensitive) → **Find**. No match: "No request matches that number and email."
- Found: number, opened date, subject, status badge, description, the replies ("Support team" tag on
  staff replies). Empty: "No replies yet. Our team will answer here."
- **Send reply** (disabled while empty): adds a customer reply authored by the requester's name (or
  email, or "Customer"). **Rule:** if the ticket was not open it becomes open again.

---

## 3. Data

All tables are created by the AI in one `<boltAction type="data">` and reached only through
`src/lib/data.ts` (`useTable('table')` → rows, loading, error, create, update, remove). Every row
also has `id` (uuid), `created_at`, `updated_at`, managed by the database.

### tickets
| Column | Type | Meaning |
|---|---|---|
| subject | text, required | One-line summary |
| description | text | The original request (shown as the first message) |
| status | text, required | One of `STATUSES`: open, pending, closed |
| priority | text, required | One of `PRIORITIES`: low, medium, high |
| department | text | One of `DEPARTMENTS` (free text in the database) |
| requester_name | text | The customer's name |
| requester_email | text | The customer's email; with the number, identifies a request on /support/status |
| custom_fields | jsonb | `{ "<ticket_fields.id>": value }` |

### ticket_messages
| Column | Type | Meaning |
|---|---|---|
| ticket_id | uuid → tickets.id, required | The ticket |
| author_name | text, required | Shown name |
| body | text, required | The reply |
| is_staff | boolean | true = agent, false = customer |

### ticket_fields
| Column | Type | Meaning |
|---|---|---|
| label | text, required | Field name |
| field_type | text, required | text, number, date or select |
| options | jsonb | Choices for select, e.g. `["Website","Mobile app"]` |
| position | integer | Order in forms and Settings |

**Request number:** the first 6 characters of the ticket id without dashes, upper-cased
(`ticketNumber()` in src/lib/helpdesk.ts). Not stored.

**Lists** (src/config/app.ts): `STATUSES`, `PRIORITIES` (each a stored `value`, a shown `label` and a
colour `tone`: open = success, pending = warning, closed = destructive; low = muted, medium =
primary, high = accent) and `DEPARTMENTS`. Badges show the label (`statusLabel`, `statusClass`…
in src/lib/helpdesk.ts).

---

## 4. Rules (all in one place)

1. A new ticket starts **open**. Public requests are **medium** priority.
2. A **staff reply** moves an **open** ticket to **pending** (waiting for the customer). Pending and
   closed tickets keep their status.
3. A **customer reply** moves a **pending or closed** ticket back to **open**.
4. Status and priority can always be set by hand on the ticket page.
5. **Deleting a ticket** deletes its replies first, then the ticket.
6. **Deleting a custom field** leaves its values in `tickets.custom_fields`; they are just no
   longer shown.
7. Dashboard stats count tickets created in the selected range; Recent Activity ignores the range.

---

## 5. Files that make up the look and the wording

| File | Holds |
|---|---|
| src/theme.css | The look placeholders (CSS variables): neutrals, brand palette, meaning colours, typography (font, base size, heading weight, letter spacing), spacing (card and control padding), shapes (radius, button and badge radius), shadows. Rewritten by Prompify from the palette + style; every use has a fallback, so a missing variable falls back to the default. |
| tailwind.config.js | Maps the variables to classes (bg-primary, text-muted-foreground…). |
| src/components/ui/Button.tsx, Card.tsx, FormControls.tsx, Badge.tsx | The shared look of buttons, cards, every form control and the status / priority badges. |
| src/components/Layout.tsx, PortalLayout.tsx | The staff frame and the public frame. |
| src/config/app.ts | Identity (app name, tagline, description, company, support email), locale, signed-in agent, statuses / priorities / departments, dashboard ranges. |
| src/config/text.ts | Every on-screen word, built from TERMS. |
| src/prompify-settings.ts | `AUDIENCE`. |
| index.html | Page title, description, theme colour. |

Components use only theme classes; there are no raw colours in components.

---

## 6. Known limitations

1. **Public pages are not private (important).** /support/status loads all tickets into the
   visitor's browser and matches number + email there, so a technically skilled visitor of a
   published app can read every ticket. Fix needs a server-side lookup in Prompify. Until then,
   do not use `'customers'` / `'both'` with real customer data.
2. **No login.** Anyone with the staff link can use the staff app.
3. **1,000 rows** at most are loaded per table (`?limit=1000` in src/lib/data.ts).
4. **Deleting a ticket is not atomic:** if the connection drops halfway, some replies can be left.
5. **Request numbers** are 6 characters of the id; two tickets could share one (very unlikely at
   helpdesk volumes; email must also match).
6. **Search** runs in the browser over the loaded tickets; replies are not searched.
7. **Outside Prompify** (no /env-config.js) the app uses the in-memory demo data in
   src/lib/demo-data.ts; changes are lost on reload.

Not included in the basic version (the AI adds them only if the user's description asks):
assigning tickets to agents, response-time targets (SLAs), canned replies, email notifications,
attachments, customer accounts.

---

## 7. Test checklist

Run with `AUDIENCE = 'both'` against the demo data (6 tickets: 2 open, 2 pending, 2 closed; 2
custom fields). Automated in `.bolt/test/flow-full.cjs` (43 checks): start the app with
`npx vite --port 5191`, then from a folder with `puppeteer-core` installed run
`node flow-full.cjs http://localhost:5191 <screenshot-prefix>`; it ends with "ALL PASSED".
Put `AUDIENCE` back to `'team'` afterwards. All must pass before pushing.

**Frame**
- [ ] No dead controls in the top bar; the menu button collapses and expands the sidebar.
- [ ] Each sidebar link opens its page and is highlighted; Tickets stays highlighted on a ticket page.

**Dashboard**
- [ ] Date range changes the stats (7 days ≤ 30 days ≤ All time = 6).
- [ ] Recent Activity and Pending Tickets are filled; clicking an item opens the ticket.

**Tickets**
- [ ] All / Open / Pending / Closed show 6 / 2 / 2 / 2 and set `?status=`.
- [ ] Search "refund" → 1 ticket; searching a custom value ("Billing portal") finds its ticket.

**New Ticket**
- [ ] Submitting creates an open ticket with the chosen priority and opens it.
- [ ] Subject and description are required.

**Ticket page**
- [ ] Priority and status changes save.
- [ ] A staff reply appears and moves open → pending.
- [ ] A custom dropdown value saves.
- [ ] Delete asks, removes the ticket and returns to the list.

**Settings**
- [ ] Empty name and a dropdown without choices are refused with their messages.
- [ ] Add text field, add dropdown with choices, rename, move up, delete all work.
- [ ] New fields appear on the New Ticket form.

**Public pages**
- [ ] The public form has no priority; sending shows a 6-character request number.
- [ ] Check this request finds it by number + email; a wrong email is refused.
- [ ] A customer reply appears (and re-opens a pending / closed ticket).
- [ ] The request appears in the staff Tickets list.

**Build**
- [ ] `npx tsc --noEmit -p tsconfig.app.json`, `npx eslint .` (0 warnings) and `npx vite build` pass.
