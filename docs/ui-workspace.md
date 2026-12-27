# Application Workspace

The signed-in app is the inside of the store on the landing page: a painted signboard and awning frame pages that stay plain and easy to read.

## Structure

- A 64px signboard holds the logo, the name and the New Sale button. A striped awning hangs below it.
- The 224px left sidebar groups role-aware routes and account controls. A yellow tag marks the current page.
- The page sits directly on the cream background, up to 1312px wide.
- A 320px side panel appears only when it has something to show: the picked product on Dashboard and Inventory, or the live summary on New Sale, Receive Stock and Adjust Stock. Every other page uses the full width.

Transaction pages place their summary in the side panel through a React portal, so checkout controls are never duplicated. Transaction state remains owned by the page. Related navigation and route access keep the existing owner/staff boundaries.

Dashboard and Inventory selections remain read-only. Inventory details expose the existing selling price/category, while Dashboard uses only its supplied stock fields. The panel links to Receive Stock, and for owners to Adjust Stock. Staff do not gain owner metrics or report access.

## Responsive behavior

| Viewport | Navigation | Context |
| --- | --- | --- |
| Below 768px | Left modal sheet | Product details in a right sheet; transaction summary within the page |
| 768–1279px | Persistent sidebar | Product details in a right sheet; transaction summary within the page |
| 1280px and above | Persistent sidebar | Side panel, shown only when needed |

On tablet/mobile, the transaction summary is a compact sticky card before the item workspace. Item count, units, estimate, validation, and final action remain accessible. Metadata can be expanded through Details. Catalog browsing and selected-item editing are separate views at every size, with internal scrolling and pagination.

Opening the side panel narrows the page, so the picked product is scrolled back into view. Closing it returns focus to the button that opened it. Desktop resizing moves the same summary to/from the inspector. Route changes reset workspace context and move focus to the working page. Native navigation/product sheets retain focus containment, Escape dismissal, and focus restoration.

Dashboard/Inventory retain their existing container-query layouts. New filter grids respond to actual content width: at 480px they use horizontal space; below that controls stack. History tables have independently scrollable horizontal/vertical regions, sticky headers, and bounded pages.

## Design system

The palette and its implementation are synchronized in [ui-color-theme.md](ui-color-theme.md). Navigation uses a darker cream; filter sections use a lighter tint; the transaction summary is a white till receipt; selected records use the blue accent surface. Existing typography remains documented in [project-typography system.md](project-typography%20system.md).

Buttons use 6px corners and cards 8px. Surfaces are flat: no gradients, blur or raised shadows, except under dialogs, sheets and toasts. Primary targets remain at least 44px. Shared field controls, pagination, table regions, quantity controls, and workflow surfaces live under `client/src/components`.

## Store pieces

`client/src/store.css` and `client/src/components/store` hold what the landing page, sign-in and app share: the paint colours, awning, shelves, ID tag, sachets, cat and product drawings.

`product-drawing.ts` picks a drawing from the product's category, then from its name, by looking for common English and Filipino words. Anything else gets a plain box. To cover a new category, add its words there. Drawings are decoration and hidden from screen readers.

The logo is a T made of an awning on its post. `client/public/favicon.svg` and `client/src/components/BrandMark.tsx` hold the same drawing, so change both together.

## Sign-in and setup

Both forms hang in the store window on an ID tag, laid out by `AuthPageLayout`. The tag swings once when the page opens and stays still with reduced motion. The landing page's demo buttons pass the chosen role to `/login`, which fills in that account from `client/src/config/demo-accounts.ts`. Under `npm run dev` these are the sample accounts from the seed script; a production build uses the live demo's accounts.

Workflow and API decisions are documented in [ui-workflows-and-pagination.md](ui-workflows-and-pagination.md).

## Browser review

Review 360px, 390px, 768px, 1024px, 1280px, and 1440px with owner/staff accounts. Check long product names and references, catalog/selected-item scroll boundaries, direct quantity entry, cost validation on another item page, error/retry states, and summary resizing.

Check table horizontal scrolling, keyboard access to pagination/evidence/details, sheets and reduction confirmation, full-day CSV/print, and browser print pagination. Desktop visual inspection was possible; a complete mobile/tablet and cross-browser pass remains a manual QA item.
