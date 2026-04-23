/**
 * Pricing is centralized so both the paywall UI and the Stripe Checkout
 * server action agree on the amount. Amounts are always stored in cents.
 */

export const PDF_UNLOCK = {
  productKind: 'pdf_unlock' as const,
  amountCents: 2900,
  currency: 'usd' as const,
  productName: 'California TBD Appeal — Clean PDF Unlock',
  productDescription:
    'One-time unlock of the clean, court-ready PDF for a single citation. Includes unlimited downloads of the same citation while your account is active.',
};

export function formatPrice(cents: number, currency: string = 'usd'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(cents / 100);
}
