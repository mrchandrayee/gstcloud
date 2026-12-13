# IAPFSAI GST Cloud — Functionality Audit

**Repository:** `mrchandrayee/iapfsaigst`  
**Working branch:** `feat/functionalize-gst-portal`  
**Main branch:** intentionally untouched  
**Review status:** implementation in progress; no merge or deployment performed.

## Product decision

The original repository contained many screens that looked complete but relied on client-side mock arrays, fake success messages, timers or simulated government API calls. Those screens were not treated as working features.

The working branch keeps the product focused on workflows that can be implemented and persisted without inventing government or payment integrations. Duplicate routes and mock-only modules have been redirected or removed. All ongoing changes are being kept on this single feature branch.

## Implemented in this branch

### 1. Authentication and account lifecycle
- User registration with password hashing.
- Required Terms and Privacy acceptance is recorded with a version identifier and timestamp.
- Email verification uses a single-use token stored as a hash.
- Password reset uses a single-use token stored as a hash.
- Login sessions use secure HTTP-only cookies and server-side session records.
- Logout revokes the session.
- Failed login attempts are rate-limited per normalized email and source IP.
- Registration and login no longer use demo accounts or hard-coded passwords.

**Configuration required:** Resend API key, verified sender address, public application URL and secure cookie configuration. If email delivery is not configured, verification/reset/invitation links cannot be delivered.

### 2. Tenant and workspace foundation
- D1-backed users, organizations, memberships and sessions.
- Membership lookup is performed on the server for protected organization resources.
- Organization profile read/update endpoints with role checks.
- Business organization member list, invitation, resend, acceptance and membership revocation.
- Invitation acceptance requires sign-in using the invited email address.
- Re-acceptance can reactivate a previously revoked/suspended membership; an active duplicate membership is rejected.
- Organization invitation tokens are hashed, expire and are replaced when resent.
- Audit events are written for important organization changes.

### 3. Business workspace
- GSTIN registration records are stored in D1 and scoped to the organization.
- GSTIN syntax and state-code checks are performed.
- GSTIN records remain `UNVERIFIED` because no live GSTN verification provider is connected.
- Invoice drafts are stored with invoice headers and line items.
- Server-side arithmetic calculates taxable value, CGST/SGST or IGST, cess and invoice total using the selected supported rate and supplier/place-of-supply state codes.
- Only tax-invoice documents are enabled in the UI. Credit notes, debit notes and bill-of-supply screens were removed because their complete statutory workflows are not implemented.
- Local invoice issue status and draft deletion are persisted.
- Business dashboard metrics and reports query saved organization invoices.
- E-Way Bill transport drafts are saved and linked to issued local invoice records.

**Limitations:** Local invoice issue status does not mean an IRN exists or that an invoice was submitted to an IRP. E-Way Bill records are drafts only. HSN/SAC code existence, exemptions, reverse-charge treatment, special place-of-supply rules and statutory rate applicability are not independently verified by the application.

### 4. Accountant workspace
- Accountant client records are stored in D1.
- Client invitations are sent to the supplied email and require acceptance by a business owner/administrator whose organization holds the invited GSTIN.
- Delegated accountant access is checked server-side before client GSTIN and invoice records are returned.
- Pending invitations can be resent; older links are invalidated.
- Accountant dashboard metrics are calculated from active delegated client records.
- GSTR-1 and GSTR-3B preparation drafts are generated from issued invoice headers and line items, saved in D1 and can be downloaded as JSON.

**Limitations:** Return preparation is an internal summary/draft, not a certified GSTN offline tool payload. It does not yet implement every statutory GSTR-1 table, amendment, advance, export, credit/debit-note, e-commerce, HSN reporting or GSTR-3B adjustment. It does not calculate or claim ITC, import GSTR-2B, reconcile purchases or submit/file returns.

### 5. Developer workspace
- API keys are generated with cryptographically random secrets.
- Only key hashes are stored; the secret is displayed once.
- Keys are production-only until an isolated sandbox data store exists.
- Implemented scopes are read-only: `gstins:read` and `invoices:read`.
- Implemented endpoints: `GET /v1/gstins` and `GET /v1/invoices`.
- API keys are tenant-scoped and revocable.
- Request logging records authenticated API method, path, response status and duration.
- API analytics and documentation describe only the implemented endpoints.
- CORS permits the custom API-key header required by browser-based playground requests.

**Limitations:** No write scopes, sandbox isolation, webhook delivery, public API onboarding/approval or government gateway APIs.

### 6. Platform administration
- First super-admin workspace is created through a one-time bootstrap endpoint protected by `ADMIN_BOOTSTRAP_TOKEN`.
- Tenant list and status operations use server-side admin checks.
- Tenant status changes are restricted to super-admin/operations roles.
- Platform user status changes are super-admin-only and revoke existing sessions.
- Audit-log viewing is backed by persisted audit records.

**Limitations:** Subscription billing, partner management, production-access application workflows, support tickets and system-wide operational dashboards were removed because their previous versions were mock-only. They can be added later when real persistence and provider workflows are designed.

### 7. Removed or redirected mock-only features
- Removed the bank-statement-to-GST parser UI and heuristic GSTR-1 generator routes. Bank narrations are not reliable proof of taxable sales or eligible ITC.
- Removed old demo OTP verification and simulated onboarding screens.
- Removed duplicate legacy invoice, GSTIN, API and report routes; supported old paths now redirect to the real workspace routes.
- Removed fake sandbox and production-access screens.
- Removed mock webhook screens and unsupported developer SDK/demo pages.
- Removed mock-only admin subscriptions, partner, support-ticket, API-config and system pages.
- Removed mock accountant reconciliation, report and client-detail pages.
- Removed the component showcase/lab from the product routes.
- Removed unused mock fixture files and obsolete layout components.
- Removed the unused R2 binding until a real document/file workflow requires it.

## Database migrations

The branch contains the ordered D1 migration series:
- `0000_brief_cannonball.sql` — legacy initial tables from the original repository.
- `0001_core_platform.sql` — users, organizations, memberships, sessions, tokens, GSTINs, invoices, invoice items and audit logs.
- `0002_eway_bills.sql` — E-Way Bill draft records.
- `0003_accountant_clients.sql` — accountant client and invitation records.
- `0004_developer_api_keys.sql` — developer credentials and request logs.
- `0005_return_drafts.sql` — persisted GSTR preparation drafts.
- `0006_organization_invitations.sql` — organization member invitations.
- `0007_auth_login_attempts.sql` — login rate-limit records.
- `0008_registration_consent.sql` — Terms and Privacy consent evidence.

The Wrangler D1 binding is configured to use `drizzle/migrations`. The original bank-statement tables from migration 0000 are left in place to avoid destructive data loss, but the bank parser routes/services have been removed from the active API.

**Important:** These migrations have not been applied by this work. Review and apply them in a controlled local/staging environment before any production deployment.

## Security and deployment changes
- Exact-origin CORS allowlist; arbitrary origin reflection removed.
- `X-API-Key` included in CORS allow headers for the developer API playground.
- API key secrets are hashed at rest.
- Authentication and invitation tokens are hashed at rest.
- Server-side membership and role checks protect organization records.
- Cloudflare deploy job is gated on frontend and backend validation.
- Backend TypeScript check and Worker dry-run were added.
- The frontend lint step is currently a reported baseline, not a blocking quality gate.

## Known quality debt and unverified items
- The earlier full frontend ESLint run reported **51 errors and 582 warnings**. Those existing violations have not all been fixed.
- No new CI workflow, local CLI build or deployment has been run after the user requested that verification wait until the branch is complete.
- Frontend type-check/build, OpenNext build, D1 migration application and browser end-to-end flows remain to be run at final verification.
- The terms and privacy pages are drafts and require formal legal review.
- Transactional email requires a verified Resend sender and secret configuration.
- No real GSP/ASP/IRP/NIC provider credentials or integration contracts are present in the repository.

## Remaining implementation before production

1. Complete invoice update/edit lifecycle, invoice PDF/export and statutory validation rules.
2. Implement GSTR-2B import, purchase register and invoice reconciliation with ITC eligibility checks.
3. Complete return tables and statutory validation against the selected GSTN filing schema/cut-off date.
4. Integrate an approved GSTIN verification provider.
5. Integrate approved IRP/GSP e-invoice generation, cancellation, signed QR and response handling.
6. Integrate NIC/GSP E-Way Bill generation, cancellation, vehicle updates and validity handling.
7. Implement actual GSTN/GSP return submission, filing acknowledgements and status reconciliation.
8. Add persistent webhooks, retry queues, idempotency and delivery logs if required.
9. Add payment gateway and subscription lifecycle only after a provider and commercial plan are selected.
10. Complete role/permission matrix, audit coverage, data export, backups and restore testing.
11. Resolve frontend lint errors, add unit/integration/e2e tests and run full final verification.
12. Replace draft legal pages with formally approved policies.

## Completion rule

Do not merge this branch into `main`, trigger deployment or claim the portal is production-ready until the remaining required workflows are implemented, the migration plan is reviewed, the full CI suite passes, and real provider integrations are tested with authorized credentials.
