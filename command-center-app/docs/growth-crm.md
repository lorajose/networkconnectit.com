# CRM de compañía para low voltage

This module lives inside the existing Command Center. It does not create a separate Site, identity provider or customer domain.

## Delivered

- `/growth`: Spanish company workspace, linked from the main navigation. Organization selection uses the existing server-side scope and administrator roles.
- Durable opportunities: customer, contact, source, seven stages, optional estimated value, next action, date, notes and existing project/estimate links. Archive instead of destructive deletion. Optimistic version checks reject concurrent overwrites.
- Aggregated pipeline across all organization opportunities, active project count and financial indicators from existing invoice, expense and time records. Unknown opportunity value stays null. Draft invoices are excluded. Pipeline is not revenue and collections are not net profit.
- Recent projects, estimates, bid documents and links into existing management flows. Up to 100 opportunities/projects/estimates and 30 documents are displayed; the pipeline and financial totals are uncapped. Search applies to the displayed opportunity list. Follow-up count is explicitly limited to that list.
- `/growth-demo`: public, read-only, synthetic low-voltage example with navigable sections and opportunity search. No customer data imports and no data mutation actions.

## Access and commercial scope

SUPER_ADMIN and INTERNAL_ADMIN can select an organization; CLIENT_ADMIN remains bound to its organization. VIEWER cannot enter CRM. Financial queries run only for internal administrators, preserving the current product policy. A future tenant-owner finance permission needs a separate product/access-control decision before self-service financial reporting can be sold to tenant admins. Existing billing, signup and subscription enforcement are unchanged. This change does not enable live subscriptions or claim that payment onboarding is production-ready.

## Rollout

1. Run the existing CI and Growth CRM MySQL checks. The integration test requires its disposable local database and cannot target production.
2. Back up the application database using the existing operational process.
3. Apply the new additive migration `20261231180000_growth_workspace` through the existing migration deployment workflow before serving `/growth`.
4. Build and deploy the app using its existing GoDaddy release process, retaining `NEXT_PUBLIC_APP_BASE_PATH=/tools/command-center` and current secrets. Do not deploy this Next.js app as static HTML.
5. In staging, create opportunities for two organizations, verify isolation and concurrent edit rejection, attach existing project/estimate records, compare financial indicators against source records and check desktop/mobile layouts.
6. Confirm the public demo has only synthetic data, then merge/release through the established production process.

Production routes after deployment: `/tools/command-center/growth` and `/tools/command-center/growth-demo`. Rolling back application code leaves the additive table intact; do not drop opportunity records as part of rollback.

## Verification

Local production build and 487 security tests passed. The dedicated MySQL workflow verifies the new migration, tenant scoping for every dataset, foreign-tenant link rejection, concurrent updates and financial arithmetic. Browser QA and live production verification require the deployment environment.
