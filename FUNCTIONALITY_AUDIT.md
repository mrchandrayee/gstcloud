# Repository Functionality Audit

**Repository:** `mrchandrayee/iapfsaigst`  
**Branch reviewed:** `main` at `1f1e7339e9c704482d45e3ce3f22b43d1c257733`  
**Audit date:** 2026-12-13

## Executive summary

The repository contains a substantial Next.js portal UI (151 App Router page files in the inspected tree), a small Hono/Cloudflare Workers API, and a D1 schema for bank statements and transactions. The current application is a UI-rich prototype, not yet a complete production GST SaaS.

A green deployment workflow proves that the configured build/deploy commands completed; it does **not** prove that the user journeys are backed by real persistence, authentication, or live GSTN integrations.

## Confirmed implementation gaps

### Authentication and tenancy
- Login uses a hard-coded demo user and accepts any email with more than three characters; the password is not verified.
- Registration waits, logs in the hard-coded demo user and routes to verification; it does not create a persisted account or send verification email.
- Workspace memberships and organization data are hard-coded in the client-side Zustand store and persisted in browser storage.
- No backend user, password, session, organization-membership or permission tables/routes were found in the inspected backend schema/API.

### Business workspace
- Invoice listing uses `MOCK_INVOICES`.
- Invoice creation calls `simulateIRNGeneration`; the UI itself states that no government submission is made.
- GSTIN lookup/verification and OTP flows use mock data or local simulated state.
- E-Way Bill listing/generation/cancellation/vehicle updates use mock data/simulated functions.
- Company profile, billing, team and role settings are not connected to persisted backend records in the inspected routes.

### Accountant workspace
- Client records, filing deadlines, reconciliation, reports and client activity are backed by mock arrays.
- Client invitations are simulated; the route explicitly says no real email is sent.
- No filing submission or live GST portal data adapter was found.

### Developer workspace and API tools
- Developer credentials and secret regeneration use mock credentials.
- API playground calls `simulateApiCall`; the UI explicitly states that calls use mock services.
- Usage analytics, request logs and webhooks are rendered from mock arrays/simulated actions.
- The displayed API endpoint catalogue is broader than the backend routes currently implemented.

### Admin workspace
- Tenants, platform users, partners, subscriptions, audit logs, tickets and system status use mock data.
- Suspend/reactivate/invite/maintenance actions show simulated success messages and do not persist platform state.

### Backend API and database
The inspected Hono API currently exposes:
- `GET /api/health`
- `POST /api/bank-parser/analyze`
- `POST /api/returns/generate-gstr1`
- `POST /api/statements/save`

The D1 schema currently contains clients, bank statements, transactions and GST returns. It does not contain the user/tenant/invoice/GSTIN/e-way-bill/API-credential/webhook models needed by the portal's other workspaces.

### GST calculation and filing safety
- Bank statement narrations do not prove that a credit is a taxable outward supply or that a debit is eligible for ITC.
- The current parser uses narration heuristics, assumes an 18% rate in several paths and calculates intra-state CGST/SGST without invoice-level place-of-supply evidence.
- The current GSTR-1 generator uses simplified assumptions and does not reconstruct a complete invoice-wise return from source invoices.
- Therefore bank-derived turnover/tax/ITC and the generated JSON must be treated as estimates for review, not as filing-ready GST data.
- Live GSTIN, NIC IRP/e-invoice, e-way bill, GST return filing, payment, email and webhook-provider integrations are not present in the inspected API implementation.

## Changes started on this branch

- Added explicit frontend and backend TypeScript validation scripts.
- Reworked GitHub Actions into separate frontend/backend validation jobs and gated deployment on both jobs.
- Removed dependency-install fallbacks that could hide lockfile errors.
- Restricted backend CORS to configured exact origins instead of reflecting arbitrary origins.
- Added estimate-only warnings to bank-statement analysis responses and the bank-to-GST UI.
- Replaced fabricated API uptime/latency claims with a live backend health probe and explicit integration status.

## Required implementation phases

1. **Platform foundation:** real authentication, password/session lifecycle, tenant isolation, role-based authorization, audit events, migrations and secure secrets.
2. **Business core:** persisted organizations/GSTINs, invoice drafts, invoice line items, credit/debit notes, document numbering, PDF/export and invoice lifecycle.
3. **Government adapters:** approved GSP/ASP/NIC integrations for GSTIN validation, IRN generation/cancellation/lookup and e-way bills. Never simulate a successful government submission in production.
4. **Accountant workflows:** client delegation/consent, multi-client data isolation, filing calendar, invoice/2B reconciliation, return preparation and filing status.
5. **Developer platform:** real API keys, scoped credentials, rate limiting, request logs, usage metering, idempotency, webhooks and delivery retries.
6. **Admin operations:** tenant/user/partner management, subscription billing, support tickets, audit logs and operational monitoring.
7. **Quality gates:** unit/integration/e2e tests, security review, migration tests, backup/restore tests and production smoke tests.

## External prerequisites for production

- Cloudflare account access and the required Worker/D1/R2 resources.
- GSTN/GSP/ASP/IRP credentials and approved access for each supported government operation.
- Transactional email provider credentials for verification, password reset and invitations.
- Payment gateway credentials if subscription billing is enabled.
- Production domain/DNS configuration and a documented secrets-rotation process.

## Static analysis baseline

The first repository-wide ESLint run reported **51 errors and 582 warnings** across the existing frontend codebase. Errors include unsafe `any` types, unescaped JSX entities, state updates inside effects and prefer-const violations. The lint step is temporarily non-blocking so that TypeScript checks and production builds can still run; this is technical debt to fix, not a clean lint result.

## Verification status

The existing `main` branch had successful workflow runs on 2026-11-27. Those runs did not include a dedicated backend TypeScript validation job. The new branch adds that check; the resulting GitHub Actions run must pass before merge/deployment.

This audit describes the code observed in the repository at the commit above. It is not a certification that all routes, edge cases, security controls or production integrations have been tested.
