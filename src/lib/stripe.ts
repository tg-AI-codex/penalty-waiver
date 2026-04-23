import 'server-only';
import Stripe from 'stripe';

/**
 * Stripe client, lazily initialized so that placeholder/missing keys during
 * local development and build time don't crash the module graph.
 */
let cached: Stripe | null = null;

export function getStripe(): Stripe {
  if (cached) return cached;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error('STRIPE_SECRET_KEY is not configured');
  }
  cached = new Stripe(key, {
    // Pinning to the SDK's preferred version keeps us off the auto-migrated
    // API track. Bump when you upgrade the SDK.
    apiVersion: '2026-03-25.dahlia',
    typescript: true,
  });
  return cached;
}

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

/** Absolute URL helper for Stripe Checkout success/cancel redirects. */
export function absoluteUrl(path: string): string {
  const base =
    process.env.APP_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    'http://localhost:3000';
  return `${base.replace(/\/$/, '')}${path.startsWith('/') ? path : `/${path}`}`;
}
