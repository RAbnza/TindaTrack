<p align="center">
  <img src="client/public/favicon.svg" alt="TindaTrack logo" width="104">
</p>

<h1 align="center">TindaTrack</h1>

<p align="center">Stock, sales and deliveries for small stores, with a record behind every change.</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" alt="TypeScript 6">
  <img src="https://img.shields.io/badge/Express-5-444444?logo=express&logoColor=white" alt="Express 5">
  <img src="https://img.shields.io/badge/PostgreSQL-Prisma%207-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL with Prisma 7">
  <img src="https://img.shields.io/badge/license-all%20rights%20reserved-lightgrey" alt="License: all rights reserved">
</p>

<p align="center"><a href="https://tindatrack.pages.dev/"><strong>Open the live demo</strong></a> · <a href="#demo-logins">Demo logins</a> · <a href="https://tindatrack-3fuz.onrender.com/health">API health</a></p>

## Table of Contents

- [About](#about)
- [Demo Logins](#demo-logins)
- [Screenshots](#screenshots)
- [Features](#features)
- [How It Works](#how-it-works)
- [Getting Started](#getting-started)
- [Usage](#usage)
- [Configuration](#configuration)
- [Tech Stack](#tech-stack)
- [Roadmap](#roadmap)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)
- [Acknowledgments](#acknowledgments)

## About

**The problem.** In a small store, stock changes all day: a delivery comes in, three bottles are sold, one breaks. When the only record is a number someone types over, nobody can say later why the shelf and the count disagree.

**Who it's for.** Small local retail stores, such as sari-sari stores, with an owner and a few staff. Amounts are in Philippine pesos and business days follow Manila time.

**What makes it different.**

- **Stock is worked out, not typed in.** There is no stock field to edit. The count is the sum of every recorded delivery, sale and correction.
- **A sale is all or nothing.** The sale, its items and its stock changes are saved together or not at all. If stock is short, nothing is saved.
- **The server has the last word.** It sets prices, totals and permissions. The app never decides them on its own.
- **Mobile first.** Every page works on a phone at the counter as well as on a computer.

TindaTrack handles one store. It isn't an accounting system, an online shop, a payroll system or an ERP.

## Demo Logins

The [live demo](https://tindatrack.pages.dev/) has two shared accounts, one for each role.

| Role | Email | Password | What to try |
| --- | --- | --- | --- |
| Owner | `abainzarendel11@gmail.com` | `qwerty12345` | Everything, including products, suppliers, staff, stock corrections, reports and audit history |
| Staff | `staff01@gmail.com` | `staff012345` | Sales, products and receiving stock |

> [!NOTE]
> These passwords work only for the TindaTrack demo. The owner email is a real address of mine, but the password above is **not** its email or Google password.

> [!IMPORTANT]
> Everyone shares this demo, and what you record changes it for others. Use sample data only, and don't enter personal, confidential or real business information.

## Screenshots

The app screenshots use made-up sample data. All of them are in [`docs/screenshots/`](docs/screenshots/).

**The landing page.** The store opens when the page loads. Scrolling then follows one shelf from the morning delivery to closing, and every bottle drawn is one in stock.

| Opening | One day, one shelf |
| --- | --- |
| <img src="docs/screenshots/desktop-landing.png" alt="Landing page showing an illustrated sari-sari store under the headline Know what's on the shelf" width="480"> | <img src="docs/screenshots/desktop-landing-story.png" alt="Landing page story at 10:30 AM, with 15 bottles left after a sale of three" width="480"> |

**Dashboard and Products.** Today's sales in charts and what needs restocking, then every product on its own bit of shelf.

| Dashboard | Products |
| --- | --- |
| <img src="docs/screenshots/desktop-dashboard.png" alt="Owner dashboard with today's sales, a chart of the last seven days, sales by the hour and best sellers" width="480"> | <img src="docs/screenshots/desktop-products.png" alt="Products page with a drawing, price and stock count for each product" width="480"> |

**New Sale and Stock Movements.** Tap products to add them, take payment by cash, GCash or Maya, then see each change in the stock history.

| New Sale | Stock Movements |
| --- | --- |
| <img src="docs/screenshots/desktop-new-sale.png" alt="New Sale page with tapped products beside a till showing the total and the change to give back" width="480"> | <img src="docs/screenshots/desktop-movements.png" alt="Stock Movements page listing sales and a correction" width="480"> |

**On a phone.**

| Landing page | Dashboard | New Sale |
| --- | --- | --- |
| <img src="docs/screenshots/phone-landing.png" alt="Landing page on a phone" width="220"> | <img src="docs/screenshots/phone-dashboard.png" alt="Dashboard on a phone" width="220"> | <img src="docs/screenshots/phone-new-sale.png" alt="New Sale page on a phone" width="220"> |

## Features

- **Selling:** tap a product to add it and tap again for one more. The till stays in view with the total, the payment by cash, GCash or Maya, and the change to give back. Receipts can be printed.
- **Products:** price and current stock for every product, search by name or code, category buttons, and low-stock warnings set for each product.
- **Receiving:** supplier deliveries with the quantity and cost of each item. One button on the dashboard starts a delivery with everything that is running low.
- **Stock corrections (owner):** say what happened, such as a new count or a broken, expired or used item. The app works out the difference and records the reason.
- **Dashboard:** for the owner, the last seven days, sales by the hour, best sellers and how people paid. Everyone sees what needs restocking.
- **Unfinished work is kept:** a half-done sale, delivery or correction is still there after you open another page or refresh, until you sign out or close the tab.
- **Management (owner):** products, suppliers and staff accounts. Records with history are deactivated rather than deleted.
- **Reports (owner):** daily sales, which you can print, save as PDF or export as CSV.
- **History (owner):** every stock movement and an audit log, showing who did what and when.
- **Roles:** staff see what they need for daily work, and the server enforces it.
- **First-time setup:** a new installation asks for the owner account before anything else.
- **Sari-sari store look:** the landing page, sign-in and app share one painted store. Small drawings show what each product is, going by its name and then its category.
- **Landing page:** an animated store that stays still for visitors who prefer reduced motion. Its demo buttons fill in the sign-in form for you.

## How It Works

**Stock is a ledger.** Every change is a stock movement with a signed quantity, linked to the sale, receipt or adjustment that caused it. Current stock is their sum:

| Movement | Change | Stock |
| --- | --- | --- |
| Opening stock | | 6 |
| Stock receipt | +12 | 18 |
| Sale | −3 | 15 |
| Adjustment out, "Broken bottle" | −1 | **14** |

**A sale is one transaction.** The app sends only the products, quantities and payment method. The server loads the current prices, checks the stock, works out the totals, then saves the sale, its items, the stock movements and the audit record together. If any step fails, all of it is undone. Each sale item keeps the price it was sold at, so a later price change never rewrites an old sale.

**Two roles.** The API checks the role on every restricted action. Hiding a page in the app is only a convenience.

| | Owner | Staff |
| --- | :---: | :---: |
| Dashboard, sales, receiving, viewing products | ✓ | ✓ |
| Editing products, suppliers, staff accounts | ✓ | |
| Sales totals and charts | ✓ | |
| Stock corrections | ✓ | |
| Reports, stock movements, audit history | ✓ | |

<details>
<summary>How the server is organized</summary>

TindaTrack is a modular monolith. A request passes through these layers in order:

```text
routes → validation → authentication and roles → services → repositories → Prisma → PostgreSQL
```

Business and transaction rules live in the services. Sign-in uses JWT bearer tokens, and the server checks on protected requests that the user is still active, so a deactivated account loses access. Money is stored as `NUMERIC(12,2)`, never floating point, and foreign keys on transaction records generally use `ON DELETE RESTRICT`.

The tables, constraints and relationships are in [Database design](docs/database-design.md) and the [ERD](docs/erd.md).

</details>

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) **24.15** or a newer 24.x release, with npm. Production runs on Node 24.
- [PostgreSQL](https://www.postgresql.org/), with an empty database such as `tindatrack_dev`.

### Installation

```bash
git clone https://github.com/RAbnza/TindaTrack.git
cd TindaTrack
npm install
```

Copy `server/.env.example` to `server/.env`, then set `DATABASE_URL` and `JWT_SECRET` (see [Configuration](#configuration)). Prepare the database:

```bash
npm run db:generate --workspace server
cd server
npx prisma migrate dev --config prisma7.config.ts
cd ..
```

Start the server and the app in two terminals:

```bash
npm run dev:server
```

```bash
npm run dev:client
```

Open `http://localhost:5173`. An empty database takes you to setup, where you create the owner account. To start with sample products and accounts instead, run `npm run db:dev:seed --workspace server` first.

## Usage

Run these from the repository root.

| Task | Command |
| --- | --- |
| Start the server | `npm run dev:server` |
| Start the app | `npm run dev:client` |
| Add sample data | `npm run db:dev:seed --workspace server` |
| Run all tests | `npm run test` |
| Run only the app's tests | `npm run test --workspace client` |
| Run only the server's tests | `npm run test --workspace server` |
| Check the app's code style | `npm run lint` |
| Build both | `npm run build` |
| Apply migrations in production | `npm run db:migrate:deploy` |
| Give the live demo a week of sales | `npm run db:demo:week --workspace server` |

The server tests need their own PostgreSQL database. Copy `server/.env.test.example` to `server/.env.test` and point it at a database whose name ends in `_test`. The tests refuse to run against any other name, which protects your development data.

<details>
<summary>What the tests cover</summary>

- **Server:** validation, sign-in, roles, receipts, adjustments, sales, stock checks, rollback when stock is short, sales made at the same time, and reports.
- **App:** routing and roles, setup, login, the landing page and its demo logins, sales and receipts, change, unfinished work, receiving, stock corrections, staff management and pagination.

</details>

## Configuration

The server reads these from `server/.env` and refuses to start if one is missing or invalid.

| Name | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string. |
| `JWT_SECRET` | Yes | Signs the login tokens. At least 32 characters; use a long random value. |
| `CLIENT_ORIGIN` | In production | The app's address, which is allowed to call the API. |
| `PORT` | No | The server's port. Defaults to `3000`. |
| `NODE_ENV` | No | `development` (default), `test` or `production`. |

The app has one setting, and it's optional during development because Vite forwards `/api` to the local server.

| Name | Required | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | In production | The deployed API's address. It becomes part of the public app, so never put a secret in a `VITE_` value. |

## Tech Stack

| Area | Technology |
| --- | --- |
| App | React 19, TypeScript, Vite, Tailwind CSS 4, React Router 7 |
| Landing page motion | anime.js 5, loaded only on the landing page |
| Server | Node.js, Express 5, TypeScript, Zod, JOSE for JWT |
| Database | PostgreSQL with Prisma 7 |
| Testing | Vitest, React Testing Library, Supertest |
| Hosting | Cloudflare Pages (app), Render (server), Neon (PostgreSQL) |

<details>
<summary>Repository structure</summary>

```text
TindaTrack/
├── client/             React app
│   └── src/
│       ├── components/ shared parts, including the store drawings
│       ├── features/   code grouped by feature, including the landing page
│       └── pages/      one file per page
├── server/             Express API
│   ├── prisma/         schema and migrations
│   └── src/
│       ├── routes/
│       ├── services/
│       └── repositories/
└── docs/               design and deployment documents
```

</details>

## Roadmap

- [x] Products, sales, receiving and stock corrections
- [x] Suppliers and staff accounts with owner and staff roles
- [x] Daily sales reports, stock history and audit history
- [x] Deployment to Cloudflare Pages, Render and Neon
- [x] Animated landing page, with the app and sign-in redesigned to match
- [x] Tap-to-add selling and receiving, and a dashboard with charts
- [ ] The next version: not planned yet

Accounting, an online shop, payroll, several stores in one account and barcode hardware are left out on purpose.

## Documentation

- [Project stories](docs/project-stories.md): what the app does, by workflow
- [Domain model](docs/domain-model.md): the business concepts and how they relate
- [Database design](docs/database-design.md) and [ERD](docs/erd.md)
- [Deployment](docs/deployment.md): Cloudflare Pages, Render, Neon, migrations and health checks
- [Workspace layout](docs/ui-workspace.md) and [workflows and pagination](docs/ui-workflows-and-pagination.md)
- [Color theme](docs/ui-color-theme.md), [typography](docs/project-typography%20system.md) and [visual refinement](docs/ui-refinement.md)

## Contributing

This is a personal project. Bug reports and suggestions are welcome as [GitHub issues](https://github.com/RAbnza/TindaTrack/issues).

## License

This repository has no license file, so default copyright applies: all rights reserved. The Archivo font is under the SIL Open Font License, and anime.js is under the MIT License.

## Contact

Rendel Abainza: [github.com/RAbnza](https://github.com/RAbnza)

## Acknowledgments

- [React](https://react.dev), [Express](https://expressjs.com) and [Prisma](https://www.prisma.io), which the app is built on.
- [anime.js](https://animejs.com), which moves the landing page.
- [Archivo](https://fonts.google.com/specimen/Archivo) by Omnibus-Type, used for the sign lettering.
