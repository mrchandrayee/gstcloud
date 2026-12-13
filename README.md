# IAPFSAI GST Cloud

A multi-workspace GST operations application built with Next.js 16, React 19, Hono, Cloudflare Workers and D1.

> **Current status:** Core account, tenant, invoice-record, accountant delegation, return-draft and developer read-only API workflows are implemented in this branch. The product is **not yet a complete statutory GST filing platform**. Live GSTN, IRP/GSP and NIC operations are not connected. See [FUNCTIONALITY_AUDIT.md](./FUNCTIONALITY_AUDIT.md).

## Repository layout

- `frontend/` — Next.js App Router UI.
- `backend/` — Hono API for Cloudflare Workers, D1 persistence and Drizzle schema.
- `backend/drizzle/migrations/` — ordered D1 SQL migrations.
- `.github/workflows/deploy.yml` — separate frontend/backend validation and gated deployment.
- `FUNCTIONALITY_AUDIT.md` — implementation inventory, known limitations and remaining roadmap.

## Implemented workflows

### Platform foundation
- Password hashing, email verification, password reset and session cookies.
- Login attempt throttling by email and source IP.
- Tenant organizations and server-side membership checks.
- Workspace invitations, email-bound acceptance and membership revocation.
- Organization profile updates and audit events.
- One-time platform super-admin bootstrap protected by a Worker secret.

### Business workspace
- Persisted GSTIN registration records. GSTN verification is not connected; new records remain unverified until a future provider integration or explicit supported verification workflow.
- Persisted invoice drafts, line items and server-side tax arithmetic.
- Local invoice issue status and draft deletion.
- Persisted E-Way Bill transport drafts linked to issued invoice records.
- Invoice-based business dashboard and date-range reports.

### Accountant workspace
- Client directory with GSTIN and email validation.
- Secure client invitation and explicit business-owner acceptance.
- Delegated access to accepted client GSTIN and invoice records.
- Invoice-backed GSTR-1 / GSTR-3B preparation drafts saved in D1.

### Developer workspace
- Scoped, hashed API keys; the secret is shown only once.
- Revocation and persisted last-use metadata.
- Read-only `GET /v1/gstins` and `GET /v1/invoices` endpoints.
- Authenticated request logs with response status and duration.
- Real API playground and usage summaries.

### Platform administration
- One-time super-admin bootstrap.
- Tenant status management.
- Platform user listing and super-admin-only user suspension/reactivation.
- Persisted audit-log viewer.

## Not implemented / disabled

The following must not be represented as live functionality:

- GSTN GSTIN verification.
- IRN generation, cancellation, signed QR codes or live e-invoice submission.
- NIC / GSP E-Way Bill generation, cancellation and vehicle updates.
- GSTN GSTR-1 / GSTR-3B submission and filing status.
- GSTR-2B import and purchase reconciliation / ITC matching.
- Payment gateway, paid subscription checkout and automated billing.
- Webhook delivery, write API scopes and isolated sandbox data.
- Statutory tax advice or a guarantee that internal draft payloads are GSTN-ready.

Invoice issue status is an internal application record. Return payloads are preparation drafts. Neither means that a government portal accepted or filed anything.

## Requirements

- Node.js 22
- npm
- Cloudflare account with Workers and D1
- A verified sender domain and Resend API key for email verification, password reset and invitations

## Local development

### Frontend

```bash
cd frontend
cp .env.example .env.local
npm ci
npm run dev
```

The frontend runs at http://localhost:3000. Set `NEXT_PUBLIC_GST_API_URL=http://localhost:8787` in `frontend/.env.local` to use the local Worker.

### Backend

```bash
cd backend
npm ci --legacy-peer-deps
cp .dev.vars.example .dev.vars
npm run dev
```

Wrangler normally serves the API at http://localhost:8787. Health endpoint: `GET /api/health`.

## Database migrations

The D1 database must be migrated before the new API routes are used.

```bash
cd backend
npm run db:migrate:local
```

For the configured remote D1 database:

```bash
cd backend
npm run db:migrate:remote
```

The Wrangler D1 binding points to `drizzle/migrations`. Review the migration files and target database before applying migrations. Never apply the remote migrations to a production database without a backup and a reviewed rollout plan.

## Required Worker configuration

Set the following Worker variables/secrets before enabling account email flows:

- `APP_BASE_URL` — public frontend URL.
- `ALLOWED_ORIGINS` — comma-separated exact frontend origins.
- `EMAIL_FROM` — sender address on a domain verified with Resend.
- `RESEND_API_KEY` — secret used by transactional email delivery.
- `ADMIN_BOOTSTRAP_TOKEN` — high-entropy one-time secret for creating the first platform super administrator.

Example commands (use your own verified values; never commit secrets):

```bash
cd backend
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put ADMIN_BOOTSTRAP_TOKEN
```

After creating and verifying the first account, open `/platform-bootstrap`, enter the one-time bootstrap token and create the platform administrator workspace. The endpoint refuses subsequent bootstrap attempts once a super administrator exists.

## Cloudflare deployment

The GitHub Actions workflow validates frontend and backend separately. Deployment to Cloudflare runs only on pushes to `main` after both validation jobs pass.

Configure repository secrets:
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

Configure the frontend build variable `NEXT_PUBLIC_GST_API_URL` to the deployed backend URL if it differs from the default. Verify the Cloudflare account, D1 database ID, custom domain and allowed origins before deployment.

## Validation

```bash
cd frontend
npm ci
npm run typecheck
npm run build
npm run build:worker
```

```bash
cd backend
npm ci --legacy-peer-deps
npm run typecheck
npx wrangler deploy --dry-run
```

The existing frontend ESLint baseline still contains legacy violations; see [FUNCTIONALITY_AUDIT.md](./FUNCTIONALITY_AUDIT.md). Lint cleanup is not considered complete.

## Security and statutory-use warning

Do not use the application as a substitute for GST professional review or official GSTN / NIC confirmation. Review GSTIN status, HSN/SAC, tax rates, place of supply, exemptions, reverse charge and source documents before relying on any invoice or return-preparation output. Live statutory submissions must remain disabled until approved provider adapters, credentials, tests and operational controls are implemented.
