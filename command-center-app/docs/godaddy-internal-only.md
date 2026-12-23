# Internal-only GoDaddy deployment
Use the server-side dashboard secret `NCI_BILLING_MODE=internal-only` only
for the approved internal operational phase (Preview and Published). This does
not change NODE_ENV or the canonical NEXTAUTH_URL; all TLS, authentication,
private storage, migration history and recovery gates remain enforced.
No billing secrets are required in this mode. Existing Stripe secrets may stay
stored but providers, checkout, plan changes, trials, Project Pass (including
premium delivery), and webhook processing are disabled. There is no self-service
registration; first-admin bootstrap stays closed and accounts are provisioned
through the existing authenticated, role-restricted user administration.
No subscription or entitlement is created automatically.
Leaving the setting absent or setting `live` requires the Stripe production
configuration (test configuration in Preview); review live prices and webhooks
and any test records before enabling real billing. Unknown modes fail startup.
