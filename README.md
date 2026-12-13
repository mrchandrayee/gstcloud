# IAPFSAI GST Cloud

IAPFSAI GST Cloud is a multi-workspace GST operations portal built with Next.js and a serverless Hono API on Cloudflare Workers.

> **Current status:** The repository is an evolving prototype. Several workspace screens still use mock/demo data. Live GSTN, NIC IRP, e-way bill, email, payment and production authentication integrations must not be assumed to exist. See [FUNCTIONALITY_AUDIT.md](./FUNCTIONALITY_AUDIT.md).

## Repository layout

- `frontend/` — Next.js App Router application (Business, Accountant, Developer and Admin workspaces).
- `backend/` — Hono API for Cloudflare Workers, Drizzle ORM and D1.
- `backend/drizzle/migrations/` — D1 SQL migrations.
- `.github/workflows/deploy.yml` — frontend/backend validation and Cloudflare deployment workflow.
- `CATALYST_DESIGN_SYSTEM.md` — UI design system.

## Requirements

- Node.js 22
- npm
- Cloudflare account with Workers, D1 and R2 resources for deployment

## Local development

### Frontend

```bash
cd frontend
cp .env.example .env.local
npm ci
npm run dev
```

The frontend runs at http://localhost:3000.

### Backend

```bash
cd backend
npm ci
npx wrangler dev
```

The backend runs on the Wrangler local development URL (normally http://localhost:8787). Its health endpoint is `GET /api/health`.

Set `NEXT_PUBLIC_GST_API_URL=http://localhost:8787` in `frontend/.env.local` to use the local API.

## Validation

```bash
cd frontend
npm ci
npm run lint
npm run typecheck
npm run build
npm run build:worker
```

```bash
cd backend
npm ci
npm run typecheck
npx wrangler deploy --dry-run
```

## Backend endpoints currently implemented

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health probe |
| POST | `/api/bank-parser/analyze` | Heuristic bank CSV analysis (estimate only) |
| POST | `/api/returns/generate-gstr1` | Simplified draft payload generation |
| POST | `/api/statements/save` | Save parsed bank statement and transactions to D1 |

The bank statement analysis is **not a statutory GST return calculation**. Review each transaction against source invoices, GSTIN, place of supply, HSN/SAC, applicable rate, exemption and ITC evidence before accounting or filing.

## Cloudflare deployment

The GitHub Actions workflow validates frontend and backend separately. Deployment to Cloudflare runs only on pushes to `main` after both validation jobs pass.

Configure these GitHub Actions secrets:
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

Confirm that the D1 database and R2 bucket names/IDs in `backend/wrangler.jsonc` belong to the intended Cloudflare account. Set `NEXT_PUBLIC_GST_API_URL` in the frontend build environment to the deployed backend URL if it differs from the default.

## Security and production readiness

Do not use the current mock authentication or simulated GST submission flows for real customer data or production filings. Implement server-side authentication, tenant isolation, authorization, validation, rate limiting, audit logging and approved GSTN/GSP adapters before enabling production customer workflows.

See [FUNCTIONALITY_AUDIT.md](./FUNCTIONALITY_AUDIT.md) for the confirmed gaps and implementation phases.
