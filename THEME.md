# Neo-Brutalism Theme — BrandEx v1.0

Complete design reference for the Neo-Brutalism (BrandEx) theme sourced from `0utLawzz/Brandex-Workflow` (`THEME.md` + `app/globals.css`) and implemented in `src/index.css`.

## 1. Color Palette

### Core Palette

| Color Name | Hex | CSS Variable | Intended Usage |
| --- | --- | --- | --- |
| Near-Black | `#0C0C0C` | `--black` / `--bg2` | Navigation chrome, footer, borders, hard shadows, primary ink |
| Warm Cream | `#F0E8D0` | `--bg` | Main page canvas background |
| Deep Cream | `#E8DFC7` | `--bg-alt` | Alternate sections, table hover rows, pagination & secondary buttons |
| Subtle Cream | `#F5EEDC` | `--bg-alt-subtle` | Alternating (odd) table zebra rows |
| Off-White | `#FAF6EE` | `--panel` | Cards, modals, panels, header text on dark |
| Pure Surface | `#FFFFFF` | `--surface` | Form inputs, light inner wells, nested sub-panels |
| Muted Ink | `#59554C` | `--muted` | Secondary captions, timestamps, helper text on cream |
| Burnt Orange | `#C94A00` | `--accent` (`--accent-hover: #A83D00`) | Primary CTAs, active navigation state, focus border |
| Bright Teal | `#0D9970` | `--accent2` | Links, Approved stage badges, action icon highlights |
| Dark Teal | `#0A6B52` | `--accent4` (`--accent4-soft: #E5F3EE`) | Delivered status, success banners, confirmation buttons |
| Bold Yellow | `#D4A800` | `--accent3` (`--accent3-soft: #FBF1C7`) | Stamps, Pending/Review highlights, warning banners, active KPI figures |
| Maroon Mark | `#7A1F1F` | `--brand-maroon` | Brand emblem square |
| Gold Mark | `#C9A227` | `--brand-gold` | Brand emblem ring & navbar tagline |

### Semantic Workflow Tokens

| Token | Hex | Soft Tint | Usage |
| --- | --- | --- | --- |
| `--danger` | `#B91C1C` | `--danger-soft: #FEE2E2` | Rejected stage, destructive actions, error alerts |
| `--info` | `#0369A1` | `--info-soft: #E0F2FE` | Dispatched stage, courier proofs, informational banners |
| `--filed` | `#6D28D9` | — | Generating Docs badge, Filed monthly chart series |

## 2. Typography

- **Display (`--font-display` / `.bx-display`):** `Bebas Neue` — page headings, modal titles, KPI stat numbers, class badges.
- **Body (`--font-sans`):** `Space Grotesk` (400 / 500 / 600 / 700) — body copy, table cells, descriptions, form values.
- **Labels (`--font-mono` / `.bx-label`):** `DM Mono` (400 / 500) — uppercase form labels, table headers, badges, buttons, case references.

## 3. Borders, Shadows & Radii

- `--border-thin`: `2px solid #0C0C0C`
- `--border-thick`: `3px solid #0C0C0C`
- `--shadow`: `5px 5px 0 #0C0C0C` (hard bottom-right offset, zero blur)
- `--shadow-sm`: `3px 3px 0 #0C0C0C`
- `--shadow-xs`: `2px 2px 0 #0C0C0C`
- `--shadow-lg`: `8px 8px 0 #0C0C0C`
- `--shadow-accent`: `4px 4px 0 #C94A00`
- `--radius-input`: **`0px`** on all inputs, selects, and textareas (`.bx-input`)
- `--radius-sm`: **`4px`** on small badges, icon buttons, alerts, and nested wells
- `--radius`: **`6px max`** on cards, modals, and primary buttons (`.bx-card`, `.bx-modal`, `.bx-btn`)

## 4. Golden Rules

- Zero gradients, zero blur shadows, zero glassmorphism (`backdrop-blur-*` prohibited).
- Everything outlined in `#0C0C0C` — no floating unbordered surfaces.
- Shadow direction: bottom-right only, hard offset (`0px` blur).
- Dark `.bx-nav` and `.bx-footer` framing with `3px solid #C94A00` border never changes.
