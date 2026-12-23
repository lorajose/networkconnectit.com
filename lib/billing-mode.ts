// Server-selected deployment mode. Never trust a client-supplied flag.
export function isBillingEnabled(value: string | undefined = process.env.NCI_BILLING_MODE): boolean {
  const mode = value?.trim().toLowerCase() || "live";
  return mode === "live";
}
