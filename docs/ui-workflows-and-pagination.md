# Transaction Workspaces and Database Pagination

## Interaction model

New Sale, Receive Stock and Correct Stock show products as tiles beside a till. Picking a product puts it straight in the till, where its quantity, cost and remove button are always at hand. Search and category buttons filter the tiles at once and never change what is in the till. Products with none left can't be added to a sale. The layout is described in [ui-workspace.md](ui-workspace.md#products-and-the-till).

The till isn't paged: totals, validation and submission always cover every line.

Correct Stock keeps the API's single-product model. A new count is compared with the latest stock from the server just before saving, so a sale made in the meantime isn't lost. Reductions still require the confirmation dialog.

## Read architecture

| Dataset | Pagination | Reason |
| --- | --- | --- |
| Products (Products, selling, receiving, corrections, dashboard) | None, full active list | One small store; category buttons and instant search need the whole list |
| Audit history | API/database, 25 by default | Unbounded growing evidence |
| Stock movements | API/database, 25 by default | Unbounded growing inventory ledger |
| Daily sales | API/database, 25 by default | Busy days can contain many transactions; aggregates cover the entire day |
| Explicit daily CSV/print | Full-day read on demand | Preserve complete historical exports; normal page visits do not load the whole day |

Pages that show products read `GET /api/products` when they open. History pages use paginated endpoints. If a store ever has thousands of products, the tiles should move back to `GET /api/products/browse`, which the server still supports but the app no longer calls.

The new endpoints are additive, leaving existing public array/report contracts intact:

- `GET /api/products/browse`: page, pageSize, search, category, sort=name|sku.
- `GET /api/products/selection?ids=...`: up to 100 IDs per batch; refresh selected snapshots and ledger stock, including inactive records for validation.
- `GET /api/audit-logs/browse`: page, pageSize, search (actor/action/entity or numeric entity ID), filter=ALL|SALES|RECEIPTS|ADJUSTMENTS, from, to.
- `GET /api/stock-movements/browse`: page, pageSize, search (product/SKU), filter=ALL|RECEIPT|SALE|ADJUSTMENT, from, to.
- `GET /api/reports/daily-sales/browse`: date, page, pageSize.

Paged reads return `pagination: { page, pageSize, total, totalPages }`, with `items` for catalog/history or `sales` and whole-day aggregates for reports. Page sizes are bounded to 100; UI choices are 10/25/50. Out-of-range pages clamp to the last page. Stable ordering adds ID tie-breakers. Count, rows, and stock/report aggregates share a repeatable-read snapshot within each request. Records may shift across requests if other users insert data; this is standard offset pagination rather than a cross-request frozen snapshot.

Filters are validated, applied before database pagination, and reset the UI page to one. Date boundaries use inclusive-from/exclusive-after-through Manila business days. No unsupported sale status or invented transaction reference filter was added.

The index migration `20261002090000_workspace_pagination_indexes` supports active-product ordering and history/report ordering/filtering. Apply through the existing migration deployment workflow when releasing the backend. It has not been applied to the deployed database by this UI task. Offset queries bound response/memory use; very deep pages and contains searches can still scan records. Cursor/streaming exports can be considered if production volumes justify them.

## State and correctness

Search/filter requests are debounced by 200ms and superseded requests are aborted; late responses are ignored. These requests apply to the history pages. Product search runs in the browser. `GET /api/products/selection` reads the latest stock of one product just before a counted correction is saved.

Mutation payloads and server calculations remain authoritative. Sale requests contain only product IDs, quantities, and payment method. Receipt requests keep supplier/reference/quantity/unit-cost values. Adjustment requests keep product/quantity delta/reason. Failed mutations preserve the draft. A failed stock refresh blocks submission and exposes retry. Editing is disabled while a transaction submits.

Daily report pagination does not change its count/total. Print and CSV explicitly fetch all selected-day transactions and preserve historical item prices. Export failures expose an error and leave the visible report intact.

## Shared patterns and verification

Components: Workbench, TillLines, ProductPicker, ProductFilters, ChartCard, ColumnChart, HistoryFilters, Pagination, DataTable, Input/Select/FormField, QuantityControl, and card surface variants. Audit evidence is extracted into AuditMetadataView, including its defensive fallback for unknown metadata.

Tests cover the existing three transaction mutations/confirmation, change, unfinished work kept after leaving a page, products picked from a link, rejected-sale stock refresh, server catalog/history pages with 120–135 records, date boundaries, stable ordering, historical prices, role restrictions, and complete-day export/print versus paged screen rows.

Manual review should cover the phone till sheet, keyboard use and quantity editing, table horizontal scrolling, long references, the native print layout, and resizing across 1024px.
