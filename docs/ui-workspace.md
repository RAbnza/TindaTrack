# Application Workspace

The signed-in app is the inside of the store on the landing page: a painted signboard and awning frame pages that stay plain and easy to read.

## Structure

- A 64px signboard holds the logo, the name and the New Sale button. A striped awning hangs below it.
- The 224px left sidebar groups role-aware routes and account controls. A yellow tag marks the current page.
- The page sits directly on the cream background, up to 1312px wide.
- New Sale, Receive Stock and Correct Stock place the till beside the products when there is room. Every other page uses the full width.

`/inventory` was merged into `/products` and redirects there. Staff can look at products and receive stock; only owners see Add, Edit and Correct, the sales charts and report data.

## Products and the till

`Workbench` lays out the three pages that change stock. `ProductPicker` shows products as tiles: tap to add, tap again for one more, with the count on the tile. `TillLines` lists what was picked, with the quantity, cost and remove controls on each line, so there is no separate view to open.

- **New Sale:** the till has the total, payment method and, for cash, `ChangeCalculator`. The cash amount is only a counter aid; it isn't sent to the server or printed.
- **Receive Stock:** each line also has a cost, and the till has the supplier and reference.
- **Correct Stock:** one product at a time. The person picks what happened, and `correction.ts` works out the difference and the reason. Taking stock away still asks for confirmation.

`/receiving?products=3,8` and `/adjustments?products=3` open with those products picked. Product cards and the dashboard's stock check use these links. `/products?show=low` opens the low-stock list.

## Unfinished work

`useDraft` keeps a sale, delivery or correction in `sessionStorage`, separately for each account, so it survives page changes and a refresh. Signing out clears it and so does closing the tab. An expired session keeps it, so the person can sign in again and finish.

## Dashboard

The owner's dashboard uses `/api/dashboard`, `/api/products` and the daily sales report: the whole of today, plus only the totals for each of the six days before. Staff see their own number of sales and the stock check, and no report is requested for them.

Charts live in `client/src/components/charts` and `client/src/features/dashboard`, with styles in `client/src/charts.css`. They are plain HTML and CSS, so there is no chart library. Columns show their value on hover and with the arrow keys, and larger charts can switch to a table. Colours are listed in [ui-color-theme.md](ui-color-theme.md#chart-colours).

## Responsive behavior

| Viewport | Navigation | Till |
| --- | --- | --- |
| Below 768px | Left modal sheet | Bar along the bottom that opens the till as a sheet |
| 768–1023px | Persistent sidebar | Bar along the bottom that opens the till as a sheet |
| 1024px and above | Persistent sidebar | Beside the products, always open |

The same work stays in the till when the window crosses 1024px. Changing pages moves focus to the working page. Sheets keep focus inside, close with Escape and return focus to the button that opened them.

Grids and filters respond to the width of the page, not the window. History tables scroll inside their own region with sticky headers and bounded pages.

## Design system

The palette and its implementation are synchronized in [ui-color-theme.md](ui-color-theme.md). Navigation uses a darker cream; filter sections use a lighter tint; the till is a white receipt; picked products use the blue accent surface. Existing typography remains documented in [project-typography system.md](project-typography%20system.md).

Buttons use 6px corners and cards 8px. Surfaces are flat: no gradients, blur or raised shadows, except under dialogs, sheets and toasts. Primary targets remain at least 44px. Shared field controls, pagination, table regions, quantity controls, and workflow surfaces live under `client/src/components`.

## Store pieces

`client/src/store.css` and `client/src/components/store` hold what the landing page, sign-in and app share: the paint colours, awning, shelves, ID tag, sachets, cat and product drawings.

`product-drawing.ts` picks a drawing from words in the product's name, in English or Filipino, then from its category. The first match wins, so list what a thing is before what it tastes of: "milk candy" is candy. Anything else gets a plain box. To cover a new kind of product, add its words there and, if needed, a drawing in `Goods.tsx`. Drawings are decoration and hidden from screen readers.

The logo is a T made of an awning on its post. `client/public/favicon.svg` and `client/src/components/BrandMark.tsx` hold the same drawing, so change both together. Browsers keep tab icons for a long time, so also raise the `?v=` number on the icon link in `client/index.html`.

## Sign-in and setup

Both forms hang in the store window on an ID tag, laid out by `AuthPageLayout`. The tag swings once when the page opens and stays still with reduced motion. The landing page's demo buttons pass the chosen role to `/login`, which fills in that account from `client/src/config/demo-accounts.ts`. Under `npm run dev` these are the sample accounts from the seed script; a production build uses the live demo's accounts.

Workflow and API decisions are documented in [ui-workflows-and-pagination.md](ui-workflows-and-pagination.md).

## Browser review

Review 360px, 390px, 768px, 1024px, 1280px, and 1440px with owner/staff accounts. Check long product names and references, a till with many lines, typing a quantity, a missing cost, error and retry states, and moving across the 1024px till breakpoint with unfinished work.

Check table horizontal scrolling, keyboard access to pagination/evidence/details, sheets and reduction confirmation, full-day CSV/print, and browser print pagination. The layouts were checked in Chrome only, from 320px to 1920px; other browsers remain a manual check.
