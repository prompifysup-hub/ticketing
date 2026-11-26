## colours

The user's palette is ALREADY applied: Prompify rewrote `src/theme.css` from it. Do not edit that
file's colour values and do not add colours anywhere else.

How the palette was mapped (for reference):

| Wizard colour | Theme variables | Where it shows in this app |
|---|---|---|
| Primary | `--primary` (+ `--primary-foreground` for text on it) | The main actions only: main buttons (New Ticket, Submit, Send Reply, Find), links, the staff's messages, the "medium" priority badge, input focus border |
| Secondary | `--secondary` (+ `--secondary-foreground`); also lightly tints `--background`, `--card`, `--muted`, `--input`, `--border` | The top header band and the customer portal's header (filled with the colour); page, cards and inputs carry a light tint |
| Accent | `--accent` (+ `--accent-foreground`) for fills, `--accent-strong` for text / icons | The active sidebar item, the active status tab and portal tab, the agent's avatar, the customer's messages, the "high" priority badge; the resolution-rate icon (`text-accent-strong`) |
| (from the style) | `--foreground`, `--muted-foreground` | Main text and secondary text |
| (fixed meaning) | `--success`, `--warning`, `--destructive` | Open (green), pending (amber), closed and errors (red). Keep them recognisable. |

Rules for components:
- Use only theme classes: `bg-background`, `bg-card`, `bg-muted`, `bg-input`, `border-border`,
  `text-foreground`, `text-muted-foreground`, `bg-primary` + `text-primary-foreground`,
  `text-primary`, `bg-secondary` + `text-secondary-foreground`, `bg-accent` + `text-accent-foreground`,
  `text-accent-strong` (accent as text or an icon on a card), `text-success`,
  `text-warning`, `text-destructive`. Opacity works: `bg-primary/15`, `hover:bg-muted/60`.
- Balance the three colours: primary for the main action of each screen, secondary for structural
  bands (headers, sidebars, section headers, hero areas), accent for selected / active states,
  highlights, counts and avatars. Do not make everything primary.
- Never write raw Tailwind colours (`bg-gray-800`, `text-blue-600`) or hex / rgb values.
- Text on a filled colour always uses its pair: `bg-primary` → `text-primary-foreground`.
- Badge colours come from the `tone` of each status / priority in `src/config/app.ts`
  (success, warning, destructive, primary, accent, muted). To recolour a badge, change its tone.
- If a genuinely new colour role is needed (rare), add a variable to `src/theme.css` AND a matching
  entry in `tailwind.config.js` `colors`, then use its class.
