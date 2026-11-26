## colours

The user's palette is ALREADY applied: Prompify rewrote `src/theme.css` from it. Do not edit that
file's colour values and do not add colours anywhere else.

How the palette was mapped (for reference):

| Wizard colour | Theme variables | Where it shows in this app |
|---|---|---|
| Primary | `--primary` (+ `--primary-foreground` for text on it) | Main buttons (New Ticket, Submit, Send Reply, Find), the active sidebar item, active status tab, links, the agent's avatar, the "medium" priority badge, input focus border |
| Secondary | tints `--background`, `--card`, `--muted`, `--input`, `--border` | Page background, cards, header, sidebar, inputs, hover states (a light tint in light mode, a faint one in dark mode) |
| Accent | `--accent` (+ `--accent-foreground`) | Highlights: the customer's avatar in conversations, the "high" priority badge, the resolution-rate icon |
| (from the style) | `--foreground`, `--muted-foreground` | Main text and secondary text |
| (fixed meaning) | `--success`, `--warning`, `--destructive` | Open (green), pending (amber), closed and errors (red). Keep them recognisable. |

Rules for components:
- Use only theme classes: `bg-background`, `bg-card`, `bg-muted`, `bg-input`, `border-border`,
  `text-foreground`, `text-muted-foreground`, `bg-primary` + `text-primary-foreground`,
  `text-primary`, `bg-accent` + `text-accent-foreground`, `text-accent`, `text-success`,
  `text-warning`, `text-destructive`. Opacity works: `bg-primary/15`, `hover:bg-muted/60`.
- Never write raw Tailwind colours (`bg-gray-800`, `text-blue-600`) or hex / rgb values.
- Text on a filled colour always uses its pair: `bg-primary` → `text-primary-foreground`.
- Badge colours come from the `tone` of each status / priority in `src/config/app.ts`
  (success, warning, destructive, primary, accent, muted). To recolour a badge, change its tone.
- If a genuinely new colour role is needed (rare), add a variable to `src/theme.css` AND a matching
  entry in `tailwind.config.js` `colors`, then use its class.
