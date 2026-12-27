

# TindaTrack Deployment Guide

This document describes the production deployment architecture and configuration used by TindaTrack.

TindaTrack is deployed as a simple three-part application:

```text
Frontend
→ Cloudflare Pages

Backend
→ Render

Database
→ Neon PostgreSQL
```

The application remains a modular monolith.

No Kubernetes, microservices, or container orchestration are required for the current project scope.

---

## Live Deployment

Frontend:
https://tindatrack.pages.dev/

Backend health:
https://tindatrack-3fuz.onrender.com/health


---

## Production Architecture

```text
┌────────────────────────────────────┐
│ Cloudflare Pages                   │
│                                    │
│ React + TypeScript + Vite          │
│ React Router BrowserRouter         │
│ SPA deep-link fallback             │
│                                    │
│ VITE_API_BASE_URL                  │
└─────────────────┬──────────────────┘
                  │
                  │ HTTPS
                  │ Authorization: Bearer <JWT>
                  ▼
┌────────────────────────────────────┐
│ Render                             │
│                                    │
│ Node.js + Express                  │
│ CORS                               │
│ JWT authentication                 │
│ /health                            │
│                                    │
│ CLIENT_ORIGIN                      │
│ JWT_SECRET                         │
│ PORT                               │
└─────────────────┬──────────────────┘
                  │
                  │ DATABASE_URL
                  ▼
┌────────────────────────────────────┐
│ Neon PostgreSQL                    │
│                                    │
│ PostgreSQL                         │
│ Prisma ORM                         │
│ committed migrations              │
└────────────────────────────────────┘
```

---

# Frontend Deployment

The frontend is located in:

```text
client/
```

and is deployed to **Cloudflare Pages**.

## Build Command

Cloudflare Pages builds the frontend from the repository workspace using:

```bash
npm run build --workspace client
```

## Build Output

The Vite production build is generated in:

```text
client/dist
```

Cloudflare Pages publishes this directory as the production frontend.

---

## Frontend Environment

The production frontend requires:

```text
VITE_API_BASE_URL
```

It points to the deployed Render backend.

Example:

```env
VITE_API_BASE_URL="https://<render-service>.onrender.com"
```

The value should contain the backend origin only.

Do not append `/api`.

For example:

```text
VITE_API_BASE_URL
https://example.onrender.com

Application request
/api/products

Final request
https://example.onrender.com/api/products
```

`VITE_API_BASE_URL` is public frontend configuration and is embedded into the Vite build. After changing it, redeploy the frontend for the new value to take effect.

Secrets must never be placed in `VITE_*` environment variables.

This includes:

- `JWT_SECRET`
- `DATABASE_URL`
- database passwords
- private credentials

---

# React Router SPA Fallback

TindaTrack uses React Router with:

```text
BrowserRouter
```

This means frontend routes are resolved by React rather than corresponding to physical files on the static host.

Examples include:

```text
/dashboard
/inventory
/products
/suppliers
/staff
/sales/new
/receiving
/adjustments
/reports
/movements
/audit
```

A direct request such as:

```text
GET /reports
```

must still serve the frontend application.

The production request flow is:

```text
Browser requests:

/reports

        ↓

Cloudflare Pages

        ↓

SPA fallback

        ↓

index.html

        ↓

React application loads

        ↓

BrowserRouter resolves /reports

        ↓

Daily Sales page renders
```

Cloudflare Pages provides SPA fallback behavior for this deployment, so no provider-specific `vercel.json`, `netlify.toml`, or similar rewrite configuration is required.

Production deployment has been verified to support direct navigation and browser refreshes on application routes.

---

# Backend Deployment

The backend is located in:

```text
server/
```

and is deployed as a Node.js web service on **Render**, using the free instance type in the Singapore region.

The Render root directory is left blank so the build runs from the repository root, where the npm workspaces are defined.

---

## Render Build Command

The Render backend build runs:

```bash
npm ci --include=dev && npm run db:generate --workspace server && npm run build --workspace server && npm run db:migrate:deploy --workspace server
```

This performs:

```text
Dependency installation
        ↓
Prisma Client generation
        ↓
TypeScript compilation
        ↓
Prisma migrations
```

`--include=dev` ensures the TypeScript compiler and Prisma CLI, which are development dependencies, are installed for the build.

---

## Production Migration Step

Render's pre-deploy command is not available on free web services, so migrations run as the last step of the build command:

```bash
npm run db:migrate:deploy --workspace server
```

This ultimately runs:

```bash
prisma migrate deploy
```

against the production database.

This ensures committed schema migrations are applied before the new application version begins serving traffic. If a migration fails, the build fails and the new version is not deployed.

The previous version keeps serving traffic while migrations run, so schema changes should remain compatible with it.

Production deployment must never use:

```bash
prisma migrate dev
```

`prisma migrate dev` remains development-only.

---

## Render Start Command

The production server starts using:

```bash
npm run start --workspace server
```

which runs the compiled Node.js server.

---

# Backend Environment Variables

The following variables are configured on the Render service:

```text
DATABASE_URL
JWT_SECRET
CLIENT_ORIGIN
NODE_VERSION
```

Render supplies these automatically, so they are not set manually:

```text
NODE_ENV
PORT
```

## DATABASE_URL

The production `DATABASE_URL` comes from the Neon project.

Use Neon's direct connection string, with connection pooling turned off, because the same value is used for Prisma migrations. The hostname should not contain `-pooler`.

The value is stored in Render's environment configuration rather than committed to the repository.

Conceptually:

```text
DATABASE_URL
→ Neon PostgreSQL direct connection string
```

The actual connection string and credentials must remain private.

---

## JWT_SECRET

`JWT_SECRET` is a production-only secret used to sign and verify authentication tokens.

It must:

- be at least 32 characters long
- use a strong randomly generated value
- not reuse the local development secret
- never be committed to Git

---

## CLIENT_ORIGIN

`CLIENT_ORIGIN` contains the deployed Cloudflare Pages frontend origin.

Example:

```env
CLIENT_ORIGIN="https://<project>.pages.dev"
```

It must contain the origin only.

Correct:

```text
https://example.pages.dev
```

Avoid:

```text
https://example.pages.dev/
https://example.pages.dev/dashboard
*
```

The Express CORS configuration uses this value to permit browser requests from the deployed frontend.

---

## NODE_VERSION

`NODE_VERSION` selects the Node.js version used by Render:

```env
NODE_VERSION="24"
```

---

## NODE_ENV

Production uses:

```env
NODE_ENV="production"
```

Render sets this value at runtime.

This also causes production environment validation to require the deployment-specific configuration.

---

## PORT

The Express application reads:

```text
PORT
```

from the environment.

Render supplies the service port at runtime, so a hard-coded production port is not required.

For local development, the default remains:

```text
3000
```

---

# CORS

The frontend and backend use different production origins:

```text
Cloudflare Pages
https://<frontend>.pages.dev

        ↓ HTTPS

Render
https://<backend>.onrender.com
```

The backend CORS policy allows requests from:

```text
CLIENT_ORIGIN
```

rather than opening the API to all browser origins.

The production configuration must not use:

```text
Access-Control-Allow-Origin: *
```

for the application frontend.

---

# PostgreSQL

Production PostgreSQL is hosted by **Neon**, in the same region as the Render backend.

Neon's free plan suspends the database after a short period of inactivity and resumes it on the next query, so the first request after an idle period can be slightly slower.

The backend communicates with PostgreSQL through:

```text
DATABASE_URL
```

The database is not accessed directly by the browser.

The flow is:

```text
Cloudflare frontend
        ↓
Render Express API
        ↓
Prisma
        ↓
Neon PostgreSQL
```

Only the backend owns database access.

---

# Prisma Production Migrations

All production schema changes are represented by committed Prisma migrations.

The production migration command is:

```bash
npm run db:migrate:deploy
```

or directly through the server workspace:

```bash
npm run db:migrate:deploy --workspace server
```

This runs:

```bash
prisma migrate deploy --config prisma7.config.ts
```

The deployment flow is:

```text
Committed migration files
        ↓
Render build begins
        ↓
Prisma Client generation
        ↓
Server build
        ↓
prisma migrate deploy
        ↓
Migration succeeds
        ↓
New Express deployment starts
```

Migration creation continues to happen only during development.

---

# Health Check

The backend exposes:

```text
GET /health
```

A healthy deployment returns:

```json
{
  "status": "ok"
}
```

Render uses `/health` as the backend health-check path.

This endpoint intentionally does not expose:

- database credentials
- JWT secrets
- environment variables
- user information
- database contents
- internal infrastructure details

Its purpose is only to confirm that the API process is alive and accepting requests.

## Keeping the Backend Awake

Render's free web services sleep after 15 minutes without traffic, and the next request can take about a minute while the service starts.

To avoid this, a cron-job.org job requests the health endpoint every 13 minutes:

```text
GET https://tindatrack-3fuz.onrender.com/health
```

The job should request `/health` rather than an `/api` route. `/health` does not query the database, so Neon can still suspend when idle and conserve its free compute hours.

Render's free allowance is 750 instance hours per workspace each calendar month. One continuously running service uses at most 744 hours, so a second always-on free service in the same workspace would exceed the allowance.

---

# Authentication

TindaTrack uses bearer-token authentication.

The production authentication flow is:

```text
User logs in
        ↓
Render Express API authenticates credentials
        ↓
Server returns JWT
        ↓
Frontend stores the authentication session
        ↓
Authenticated requests send:

Authorization: Bearer <token>
```

Authentication cookies are not currently used.

Because of this:

- API requests do not require `credentials: "include"`
- SameSite authentication-cookie configuration is not required
- credentialed-cookie CORS configuration is not required
- frontend and backend production traffic should use HTTPS

The production `JWT_SECRET` must remain private.

---

# Production Environment Summary

## Cloudflare Pages

```text
Platform:
Cloudflare Pages

Source:
GitHub repository

Production branch:
main

Build:
npm run build --workspace client

Output:
client/dist

Environment:
VITE_API_BASE_URL=https://<render-service>.onrender.com
```

---

## Render Backend

```text
Platform:
Render (free web service)

Region:
Singapore

Root directory:
blank

Source:
GitHub repository

Build:
npm ci --include=dev &&
npm run db:generate --workspace server &&
npm run build --workspace server &&
npm run db:migrate:deploy --workspace server

Start:
npm run start --workspace server

Health check:
/health

Keep-awake job:
cron-job.org → GET /health every 13 minutes

Environment:
DATABASE_URL
JWT_SECRET
CLIENT_ORIGIN
NODE_VERSION

Supplied by Render:
NODE_ENV
PORT
```

---

## Neon PostgreSQL

```text
Platform:
Neon

Region:
Singapore

Consumed by:
Express backend only

Connection:
DATABASE_URL (direct, not pooled)

Schema management:
Prisma migrations
```

---

# Deployment Sequence

To set up the production deployment from scratch, follow this order:

```text
1. Create a Neon project and copy its direct connection string.

2. Create a Render web service from the GitHub repository.

3. Leave the root directory blank and select the same region as Neon.

4. Configure the backend build and start commands.

5. Configure DATABASE_URL, JWT_SECRET, CLIENT_ORIGIN, and NODE_VERSION.
   CLIENT_ORIGIN is the Cloudflare Pages frontend origin.

6. Configure /health as the Render health check.

7. Deploy the backend. The build also applies Prisma migrations.

8. Verify GET /health.

9. Create the Cloudflare Pages project from the same GitHub repository.

10. Configure:
    npm run build --workspace client

11. Configure:
    client/dist
    as the frontend build output.

12. Configure VITE_API_BASE_URL
    with the Render backend origin.

13. Deploy the frontend.

14. If the frontend origin differs from CLIENT_ORIGIN,
    update CLIENT_ORIGIN and redeploy the backend.

15. Create the first OWNER account immediately.
    Setup is public until an account exists.

16. Schedule GET /health every 13 minutes.

17. Verify authentication, API requests, database access,
    and SPA deep links.
```

---

# Production Verification

The deployed application should be verified through the complete business workflow rather than only checking that the landing page loads.

## Infrastructure

Verify:

- Cloudflare Pages frontend is reachable over HTTPS.
- Render backend is reachable over HTTPS.
- `GET /health` returns HTTP 200.
- Neon PostgreSQL is reachable by the backend.
- The keep-awake job reports successful `/health` requests.
- Prisma migrations have been applied successfully.
- Production environment validation passes.

## Authentication

Verify:

- first-owner setup works against a fresh production database
- OWNER login works
- STAFF login works
- sign-out works
- protected API requests use the bearer token
- unauthenticated protected routes redirect appropriately

## Inventory Flow

Verify:

```text
Create product
        ↓
Create supplier
        ↓
Receive stock
        ↓
Inventory reflects stock movement
        ↓
Record sale
        ↓
Inventory decreases
        ↓
Movement history records evidence
```

Inventory quantities must continue to be derived from stock movements rather than edited directly.

## Sales

Verify:

- sale recording works
- stock validation works
- successful sales generate movement records
- sale receipt renders from server-returned data
- receipt printing works
- Daily Sales reporting works

## SPA Deep Links

Directly open and refresh routes such as:

```text
/inventory
/reports
/sales/new
```

They must load the React application rather than returning a static-host 404 page.

## CORS

Verify that the Cloudflare Pages frontend can call the Render backend using:

```text
CLIENT_ORIGIN
```

without using an unrestricted `*` origin.

---

# Secrets and Repository Safety

The following must never be committed:

```text
server/.env
client/.env
DATABASE_URL credentials
JWT_SECRET
production database passwords
```

The repository should commit only example configuration:

```text
server/.env.example
client/.env.example
server/.env.test.example
```

Production environment values belong in Cloudflare and Render environment-variable configuration.

Public deployment URLs may be documented because they are not secrets.

---

# Local vs Production Configuration

## Local Development

```text
Frontend:
http://localhost:5173

Backend:
http://localhost:3000

CLIENT_ORIGIN:
http://localhost:5173

VITE_API_BASE_URL:
empty

API requests:
Vite development proxy
```

## Production

```text
Frontend:
Cloudflare Pages

Backend:
Render

Database:
Neon PostgreSQL

CLIENT_ORIGIN:
Cloudflare Pages origin

VITE_API_BASE_URL:
Render backend origin

API requests:
Browser → Render directly over HTTPS
```

---

# Future Provider Changes

The application is not tightly coupled to Cloudflare Pages, Render, or Neon.

The deployment architecture depends only on:

```text
Static frontend hosting
+
Node.js hosting
+
PostgreSQL
```

A future provider change should normally require configuration changes rather than application architecture changes.

For example:

```text
Frontend provider changes
→ update frontend build/deployment configuration

Backend provider changes
→ configure the same server environment variables

PostgreSQL provider changes
→ update DATABASE_URL
```

The core TindaTrack application architecture remains unchanged.