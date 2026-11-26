## all-styles

The chosen style's numbers are ALREADY applied by Prompify in `src/theme.css`: light or dark,
font, base text size (scales the whole app), heading weight, letter spacing, card padding, input
padding, corner radius, button shape, badge shape and shadows. Do not edit those values.

Your job is what variables cannot express: the character of the style. Work in this order and
stop when the app clearly feels like the style:
1. Shared pieces first, so every page follows: `src/components/ui/Button.tsx` (variants),
   `Card.tsx` (border / shadow / title size), `FormControls.tsx` (filled vs outlined inputs, focus),
   `Badge.tsx` (size, weight), `src/components/Layout.tsx` (header and sidebar treatment),
   `PortalLayout.tsx`, `dashboard/StatsCard.tsx`, `TicketList.tsx` (cards vs rows).
2. Then pages, only for page spacing (`space-y-*`, `p-*`) and page-title size (`text-2xl` on h1).

Keep: the pages, the sidebar + header layout, the order of sections, every button and behaviour,
the wording (src/config/text.ts). Use only theme classes for colour (see colours.md); where a
style guide names a colour, use the matching theme colour instead. Do not import other fonts and
do not add a light / dark switch: both come from the theme.

Current classes you will be changing (for orientation):
- Header: `bg-card border-b-1 border-border h-14`; app name `text-lg font-semibold`.
- Sidebar: `bg-card border-r-1 border-border`; items `px-3 py-2 rounded-lg text-sm font-medium`,
  active `bg-primary/15 text-primary`.
- Page: `container mx-auto p-6` with `space-y-6`; titles `text-2xl font-heading`.
- Card: `bg-card rounded-lg p-[var(--card-padding)] shadow-card`; CardTitle `text-lg font-semibold`.
- Inputs: filled `bg-input`, `border border-transparent focus:border-primary`.
- Ticket list items: nested cards `bg-card rounded-lg p-4 hover:bg-muted/60`.
- Status tabs: `px-3 py-1.5 rounded-lg text-sm font-medium`, active `bg-primary/15 text-primary`.

## apple

Calm, airy, premium. Space and restraint do the work.
- Header: translucent `bg-card/80 backdrop-blur-md`, hairline `border-b border-border`; app name
  `font-semibold tracking-tight`.
- Sidebar: `bg-background` with no right border; items `rounded-lg py-2.5`, active
  `bg-muted text-foreground font-semibold` (colour only on the icon: `text-primary`).
- Pages: `p-8`, `space-y-8`; titles `text-3xl font-heading tracking-tight`.
- Cards: no borders, soft shadow (already), CardTitle `text-xl font-semibold tracking-tight`.
- Ticket list: rows, not nested cards — items `bg-transparent rounded-xl p-4 hover:bg-muted/50`,
  list `divide-y divide-border`.
- Buttons: primary is the pill (already); secondary `bg-muted text-primary hover:bg-muted/70`.
- Inputs: filled, `rounded-xl`, focus `ring-4 ring-primary/20 border-primary`.
- Badges: quiet — `text-xs font-medium px-2.5 py-0.5`.
- Stats: value `text-4xl font-semibold tracking-tight`; icon box `rounded-full`.
- Motion: `transition-all duration-200`; nothing bouncy.

## airbnb

Warm, friendly, rounded, photography-magazine pacing.
- Cards: the radius is already large; CardTitle `text-xl font-semibold tracking-tight`; ticket
  cards lift on hover: `hover:shadow-lg transition-shadow` instead of a colour change.
- Sidebar items `rounded-full px-4`; active `bg-foreground text-background font-semibold`.
- Status tabs: underline style — `rounded-none border-b-2 border-transparent pb-2`, active
  `border-foreground text-foreground font-semibold` (no background).
- Buttons: primary `font-semibold px-6 py-3` for page actions (New Ticket, Submit, Send);
  secondary outlined `bg-transparent border border-foreground/20 hover:border-foreground`.
- Inputs: visible border `border border-border`, focus `border-foreground ring-1 ring-foreground`.
- Badges: `text-xs font-semibold`.
- Pages: `space-y-8`; titles `text-3xl font-heading`.
- Avatars stay round; use the accent for the customer avatar (already).

## stripe

Precise, refined, trustworthy. Light headings, crisp borders, measured spacing.
- Titles: `text-3xl font-heading tracking-tight` (weight 300 is already set).
- Cards: `border border-border` plus the shadow (already); CardTitle `text-base font-medium`.
- Inputs: outlined, not filled — `bg-card border border-border`, focus `border-primary ring-2 ring-primary/20`.
- Buttons: primary adds `shadow-sm`; secondary `bg-card border border-border text-foreground hover:bg-muted`.
- Ticket list: tighter rows — items `p-3`, subject `text-base font-medium`, description `line-clamp-1`.
- Badges: `text-xs font-medium px-2 py-0.5`.
- Stats: value `text-3xl font-light tabular-nums`.
- Header and sidebar: `bg-card` with `border-border` hairlines; active item `bg-primary/10 text-primary`.

## notion

Quiet, document-like, warm neutrals; content first, chrome nearly invisible.
- Sidebar: `bg-muted` with no border; items `py-1.5 rounded-md hover:bg-foreground/5`, active
  `bg-foreground/10 text-foreground font-medium` (no colour tint).
- Header: `bg-background border-b border-border`.
- Pages: `space-y-10`; titles `text-3xl font-heading tracking-tight`.
- Cards: `border border-border`, no shadow; CardTitle `text-base font-semibold`.
- Ticket list: rows — items `bg-transparent rounded-md p-3 hover:bg-muted`, list `divide-y divide-border`.
- Buttons: primary small and solid; secondary ghost `bg-transparent hover:bg-muted text-foreground`.
- Inputs: `bg-card border border-border rounded-md`.
- Badges: pill (already), `text-xs font-medium`.

## linear

Dense, precise, dark. Small type, thin borders, nothing decorative.
- Header: `h-12 bg-background border-b border-border`.
- Sidebar: `bg-background border-r border-border`; items `py-1.5 text-sm`, active
  `bg-muted text-foreground` with the icon in `text-primary`.
- Titles: `text-xl font-heading tracking-tight`; pages `p-5 space-y-5`.
- Cards: `border border-border` (inset highlight shadow already); CardTitle `text-sm font-medium`.
- Ticket list: compact rows — items `p-3 border-b border-border rounded-none hover:bg-muted/50`,
  subject `text-sm font-medium`, description `line-clamp-1 text-sm`; badges `text-xs px-2 py-0.5`.
- Buttons: secondary `bg-foreground/[0.03] border border-border hover:bg-foreground/[0.06]`;
  sizes one step smaller (`sm` for most actions).
- Inputs: `bg-background border border-border text-sm`, focus `border-primary`.
- Stats: value `text-2xl font-medium`.

## figma

Playful and bold, confident contrast, pill geometry.
- Titles: `text-3xl font-heading tracking-tight`; pages `space-y-8`.
- Buttons: pill (already); secondary outlined `bg-transparent border-2 border-foreground`.
- Status tabs and sidebar items: `rounded-full`; active `bg-foreground text-background`.
- Cards: `border border-border`, no shadow; CardTitle `text-xl font-medium`.
- Stats: icon box `rounded-full bg-accent/15`; value `text-4xl font-medium`.
- Badges: pill (already), `font-medium`.
- Inputs: `rounded-xl border border-border bg-card`.

## spotify

Bold, dense, dark; content brightens on hover.
- Sidebar: `bg-background` with no border; items `font-bold text-muted-foreground hover:text-foreground`,
  active `text-foreground bg-muted`.
- Titles: `text-3xl font-heading` (bold already); pages `space-y-4`.
- Cards: no border; ticket cards `hover:bg-muted transition-colors`; subject `font-bold`.
- Buttons: pill (already), primary `font-bold px-6`; secondary `bg-transparent border border-muted-foreground hover:border-foreground`.
- Badges: `text-xs font-bold px-2 py-0.5` (small corners already).
- Inputs: `rounded-full bg-muted` for search; other inputs `rounded-md`.

## framer

Cinematic, dark, motion-forward; big type, deep space.
- Titles: `text-4xl font-heading tracking-tight`; pages `p-8 space-y-10`.
- Header and sidebar: `bg-background`, hairline `border-border`.
- Cards: `rounded-xl border border-border bg-card`; CardTitle `text-xl font-medium tracking-tight`.
- Buttons: pill (already); secondary frosted `bg-foreground/10 text-foreground hover:bg-foreground/20 backdrop-blur`.
- Motion: cards and buttons `transition-transform duration-200 hover:scale-[1.01]`.
- Badges: pill (already).

## raycast

A precision instrument: crisp edges, subtle depth, opacity hovers.
- Cards: `border border-border` (inset highlight shadow already); CardTitle `text-base font-medium`.
- Buttons: secondary `bg-foreground/[0.03] border border-border`; all buttons hover with
  `hover:opacity-80` instead of a colour change.
- Inputs: `bg-background border border-border`, focus `border-primary`.
- Badges: keyboard-key look — `border border-border bg-muted text-xs font-medium px-2 py-0.5`.
- Ticket list: compact rows with `border-b border-border`; subject `font-medium`.
- Titles: `text-2xl font-heading`.

## supabase

A developer tool: dark, regular-weight type, green-tinted highlights, mono details.
- Cards: `border border-border rounded-md`, no shadow; CardTitle `text-base font-normal`.
- Sidebar: active item `bg-muted text-foreground border-l-2 border-primary rounded-none`.
- Buttons: primary pill (already); secondary pill `bg-transparent border border-border hover:border-foreground/40`.
- Inputs: `bg-background border border-border rounded-md`, focus `border-primary/60`.
- Badges: pill (already), `text-xs font-medium` with a faint border `border border-border`.
- Ticket numbers and dates in `font-mono text-xs`.
- Titles: `text-2xl font-heading` (regular weight already).
