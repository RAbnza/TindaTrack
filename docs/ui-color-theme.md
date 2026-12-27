# UI Color Theme: Sari-Sari Store

The theme is a painted sari-sari store: the brand's blue signboard, warm cream paper and wood, and small amounts of awning red, sachet yellow and leaf green. The frame carries the colour so that tables and forms can stay plain.

Paint colours live in `client/src/store.css` as `--store-*`. The app's semantic tokens in `client/src/index.css` are built on them, and the landing page's `--lp-*` variables point to them.

## Paint colours

| Token | Value | Used for |
| --- | --- | --- |
| store-red | #C8322B | Awning stripes, straps |
| store-yellow | #F7B82D | New Sale button, current page, price labels |
| store-green | #1F6B4A | Counters |
| store-cream | #FFF6E3 | ID tags, counter tags |
| store-ink | #2A1A14 | Text |
| store-night | #12213F | Inside of the store |
| store-wood | #A8713D | Shelves |

## Semantic tokens

| Token | Value | Purpose |
| --- | --- | --- |
| background | #FAF1DE | Page background |
| foreground / card-foreground / popover-foreground | #2A1A14 | Headings and primary text |
| card / popover | #FFFFFF | Forms, tables and records |
| primary | #3157A0 | Signboards, primary actions, interactive emphasis |
| primary-hover | #254580 | Primary hover |
| primary-foreground | #FFFFFF | Text on primary |
| secondary / navigation | #F4E9D2 | Table headers, navigation, till background |
| secondary-foreground | #54413A | Body text, field labels |
| muted | #EADFC9 | Quiet surface contrast |
| muted-foreground | #6B574C | Supporting details |
| accent | #DFE8F8 | Selected rows and options |
| accent-foreground | #254580 | Text on selected surfaces |
| surface-tint | #FDF7E9 | Filters, shelves, inline summaries |
| border | #E2D4B9 | Dividers |
| input | #927E69 | Form-control borders |
| ring | #3157A0 | Keyboard focus |
| success / success-soft | #1F6B4A / #DFEFE3 | Positive inventory states |
| warning / warning-soft | #80500B / #FFECC2 | Low stock or attention |
| destructive / destructive-soft | #B3261E / #FBE6E1 | Errors, reductions, destructive actions |
| destructive-foreground | #FFFFFF | Labels on solid destructive buttons |
| info / info-soft | #235F87 / #E0EDF6 | Informational states |
| disabled-foreground | #75624F | Placeholders and unavailable controls |

## Usage

- Keep forms, tables and records on white, and let the frame carry the colour.
- Use blue for actions and selected states. Yellow marks where you are, the New Sale button and prices.
- Red paint is decoration. Errors use the darker destructive red, always with text.
- Stock status always combines text and colour. Do not rely on colour alone.
- Cards have default, tint and bare variants. Use bare when a class of its own sets the look, as on the dashboard signboard.
- Use solid destructive buttons only for actions that reduce or remove data.
- Use the semantic tokens in the app, and `--store-*` only for store pieces. Avoid gradients and new palettes for single features.

## Chart colours

Set in `client/src/charts.css`. Each chart uses one colour unless the colour itself means something.

| Used for | Colours |
| --- | --- |
| Single charts, such as sales by the hour and best sellers | #3157A0 |
| Last 7 days, on the blue signboard | #A9C0EC, with today in store-yellow |
| Payments: cash, GCash, Maya | #3157A0, #E0A022, #2F8A5B |
| Stock: enough, low, none left | #2F8A5B, #E0A022, #B3261E |

The payment and stock sets were checked for colour-blind separation on white. The amber is below 3:1 against white, so its name and value are always written beside it.

## Contrast

| Combination | Ratio |
| --- | --- |
| Ink on white / background / yellow | 16.72:1 / 14.89:1 / 9.43:1 |
| Secondary text on white / navigation | 9.57:1 / 7.95:1 |
| Muted text on white / background / navigation | 6.79:1 / 6.05:1 / 5.64:1 |
| Primary with white / cream | 7.00:1 / 6.51:1 |
| Success, warning, destructive and info on their soft surfaces | 5.40:1, 5.87:1, 5.45:1, 5.76:1 |
| Placeholders on white | 5.81:1 |
| Input border on white | 3.88:1 |

All text exceeds WCAG AA's 4.5:1, and input borders exceed the 3:1 needed for controls. Lettering is covered in [project-typography system.md](project-typography%20system.md).
