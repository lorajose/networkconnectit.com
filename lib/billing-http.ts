import { NextResponse } from "next/server";
import { isBillingEnabled } from "./billing-mode";

// Disable billing routes before authentication, body parsing, provider calls,
// or entitlement mutation. Non-successful webhooks must never acknowledge a payment.
export function billingDisabledResponse() {
  return isBillingEnabled() ? null : NextResponse.json(
    { ok: false, code: "BILLING_DISABLED" },
    { status: 404, headers: { "Cache-Control": "private, no-store" } }
  );
}
