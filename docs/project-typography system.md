# Typography System

TindaTrack uses two voices: painted sign lettering for titles and the numbers that matter, and the device's own sans-serif for everything else. Text should support scanning without turning every label into a heading.

## Font family

Use the native sans-serif stack for body text, navigation, forms and tables:

```css
ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
```

This uses the platform’s UI font, including Segoe UI on Windows. The previous implementation declared Inter without loading it. The new system makes the native-font behavior intentional and avoids a remote font dependency.

The stack is defined once as `--font-sans` in `client/src/index.css` and consumed by the body. Form controls inherit the family without overriding their size and weight utilities.

Sign lettering is Archivo, a variable font served with the site from `@fontsource-variable/archivo` and defined as `--font-sign` in `client/src/store.css`. Apply it with the `sign` class. Use it for the logo's name, page titles, section titles on Dashboard and reports, product names in the side panel, prices on shelf labels, stock counts and totals. Do not use it for sentences, labels, buttons or table cells.

## Weights

- **400:** body text, navigation, metadata, helper text.
- **500:** controls, active navigation, labels, product names, important table cells.
- **600:** product names and headings inside cards.
- **800:** sign lettering only. The `sign` class sets it, so do not add a weight utility.

Routine UI does not use 700. Existing `font-bold` utilities resolve to 600 through the shared weight token; updated pages explicitly use `font-semibold`. Preserve hierarchy through size, spacing, and semantic text colors.

## Type scale

All rem values assume the browser’s normal 16px root size; do not override the user’s root font size.

| Role | Tailwind utility / token | Size | Line height | Weight |
| --- | --- | --- | --- | --- |
| Page title | `sign`, sized by `.page-heading` | 28–40px | 1.05 | 800 |
| Section title | `sign text-xl` | 20px | 1.4 | 800 |
| Heading inside a card | `text-section` / `--text-section` | 16px | 1.5 | 600 |
| Body and form label | `text-sm` | 14px | 1.5 | 400 / 500 |
| Navigation and compact chrome | `text-ui` / `--text-ui` | 13px | 1.45 | 400 / 500 |
| Caption, SKU, helper text | `text-caption` / `--text-caption` | 12px | 1.5 | 400 |
| Counter value, total | `sign`, sized by its component | 28–36px | 1–1.1 | 800 |
| Today's sales | `sign`, sized by `.sales-sign` | 40–80px | 1 | 800 |
| Mobile input | Base input style / `text-base` | 16px | 1.5 | 400 |

The semantic utilities are defined in Tailwind’s inline theme. Existing utilities remain available: `text-lg` is 17px, `text-xl` is 20px, `text-2xl` is 22px, `text-3xl` is 30px, and `text-4xl` is 32px. These aliases keep older pages within the same restrained scale.

Use 12px only for short metadata. Instructions, errors, body copy, and form labels should normally stay at 14px. Do not shrink text to fit a crowded layout; allow wrapping or collapse secondary panels.

## Forms and controls

Labels and buttons use 14px / 500. The shell may use 13px for short navigation or compact action labels. Targets remain at least 44px tall; compact typography does not mean tiny hit areas.

Inputs, textareas, and selects default to 16px on mobile and 14px at widths of 768px and above. An explicit `text-base` utility may keep a form at 16px on desktop, including Login and Setup. Base control rules live in `@layer base` so they do not silently override utility font sizes or weights.

Errors remain near the relevant form and use the existing destructive text token. Helper text uses 12px or 14px and comfortable line height.

## Tables, records, and numeric values

Use 12px / 500 for short table headers and 14px / 400 for table bodies. Product titles use 14px or 16px / 500–600. Use `tabular-nums` for prices, quantities, totals, and dashboard values.

Keep identifiers readable: allow SKUs and long record names to wrap rather than widening the workspace. Numeric emphasis should come from size and weight; warning and danger accents communicate stock state.

## Tracking and colors

Headings may use slightly tight tracking. Body text and controls use normal tracking. Avoid decorative uppercase and wide tracking for everyday navigation or metadata.

Use the semantic colors defined by [UI Color Theme: Sari-Sari Store](ui-color-theme.md):

- Headings and important values: `text-foreground`.
- Body text and labels: `text-secondary-foreground` or `text-foreground`.
- Short supporting metadata: `text-muted-foreground`.
- Disabled text and placeholders: `text-disabled-foreground`.
- Current page in the navigation: ink on yellow, set by `.nav-link`.

Small text on soft semantic backgrounds uses the existing secondary foreground for readable contrast. Status badges retain their semantic background and colored dot, along with an explicit status label. Muted text remains suitable on white surfaces; use secondary foreground for helpers on the application background.

## Implementation examples

```tsx
<h1 className="sign">Dashboard</h1>
<h2 className="sign mb-3 text-xl">Needs restocking</h2>
<p className="text-sm leading-6 text-secondary-foreground">Store overview</p>
<span className="text-caption text-muted-foreground">COKE-1L</span>
<p className="metric-value sign">₱4,820.50</p>
```

Dashboard layout responds to the actual width of its page container, rather than the browser width alone. This preserves readable text when the left navigation and side panel reduce the central workspace.
