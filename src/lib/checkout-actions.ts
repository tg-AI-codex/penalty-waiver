'use server';

import 'server-only';
import { and, eq } from 'drizzle-orm';
import { db, schema } from '@/db/client';
import { requireUser } from '@/lib/auth';
import {
  createPendingOrder,
  fulfillOrder,
  getPendingOrderForCitation,
  isCitationUnlocked,
  linkCheckoutSession,
} from '@/lib/orders';
import { PDF_UNLOCK } from '@/lib/pricing';
import { absoluteUrl, getStripe, isStripeConfigured } from '@/lib/stripe';

export interface CheckoutResult {
  ok: boolean;
  error?: string;
  url?: string;
}

export interface ConfirmResult {
  ok: boolean;
  unlocked: boolean;
  error?: string;
}

/**
 * Create (or reuse) a pending order for the given citation and return a
 * Stripe Checkout URL the client can redirect to.
 *
 * The citation must belong to the authenticated user and must not already
 * be unlocked.
 */
export async function createCheckoutForCitation(
  citationId: string,
  locale: string = 'zh-CN',
): Promise<CheckoutResult> {
  try {
    const user = await requireUser();

    const [citation] = await db
      .select({
        id: schema.citations.id,
        number: schema.citations.citationNumber,
      })
      .from(schema.citations)
      .where(
        and(eq(schema.citations.id, citationId), eq(schema.citations.userId, user.id)),
      )
      .limit(1);

    if (!citation) return { ok: false, error: 'Citation not found' };

    if (await isCitationUnlocked(citationId)) {
      return { ok: false, error: 'This citation is already unlocked.' };
    }

    if (!isStripeConfigured()) {
      return {
        ok: false,
        error:
          'Payments are not configured yet. Ask the operator to set STRIPE_SECRET_KEY.',
      };
    }

    // Reuse an existing pending order instead of multiplying them; this
    // keeps our order table clean if the user bounces out of Checkout.
    let order = await getPendingOrderForCitation(citationId, user.id);
    if (!order) {
      order = await createPendingOrder({
        userId: user.id,
        citationId,
      });
    }

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: user.email,
      client_reference_id: order.id,
      metadata: {
        orderId: order.id,
        citationId,
        userId: user.id,
      },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: PDF_UNLOCK.currency,
            unit_amount: PDF_UNLOCK.amountCents,
            product_data: {
              name: PDF_UNLOCK.productName,
              description: PDF_UNLOCK.productDescription,
              metadata: {
                citationNumber: citation.number ?? '',
              },
            },
          },
        },
      ],
      success_url: absoluteUrl(
        `/${locale}/dashboard/citations/${citationId}?unlock=success&session_id={CHECKOUT_SESSION_ID}`,
      ),
      cancel_url: absoluteUrl(
        `/${locale}/dashboard/citations/${citationId}?unlock=cancel`,
      ),
      // For card-on-file future extensions (e.g. success-fee) we'd set
      // payment_intent_data.setup_future_usage = 'off_session' here.
    });

    if (!session.url) {
      return { ok: false, error: 'Stripe did not return a checkout URL.' };
    }

    await linkCheckoutSession(order.id, session.id);

    return { ok: true, url: session.url };
  } catch (err) {
    console.error('[createCheckoutForCitation]', err);
    return { ok: false, error: (err as Error).message ?? 'Unknown error' };
  }
}

/**
 * Server-side safety net: when the user returns from Stripe via
 * `?unlock=success&session_id=...`, verify the session with Stripe directly
 * and fulfill the order. Idempotent against the webhook's fulfillment —
 * whichever arrives first wins. Prevents "paid but locked" races when the
 * webhook is slow or dropped.
 */
export async function confirmCheckoutSession(
  sessionId: string,
  citationId: string,
): Promise<ConfirmResult> {
  try {
    const user = await requireUser();

    if (!isStripeConfigured()) return { ok: true, unlocked: false };
    if (await isCitationUnlocked(citationId)) return { ok: true, unlocked: true };

    const [order] = await db
      .select({
        id: schema.orders.id,
        userId: schema.orders.userId,
        citationId: schema.orders.citationId,
      })
      .from(schema.orders)
      .where(eq(schema.orders.stripeCheckoutSessionId, sessionId))
      .limit(1);

    if (!order || order.userId !== user.id || order.citationId !== citationId) {
      return { ok: false, unlocked: false, error: 'Order not found' };
    }

    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== 'paid') {
      return { ok: true, unlocked: false };
    }

    const paymentIntentId =
      typeof session.payment_intent === 'string'
        ? session.payment_intent
        : (session.payment_intent?.id ?? '');

    const result = await fulfillOrder({
      stripeCheckoutSessionId: session.id,
      stripePaymentIntentId: paymentIntentId,
    });

    return { ok: true, unlocked: result.fulfilled };
  } catch (err) {
    console.error('[confirmCheckoutSession]', err);
    return { ok: false, unlocked: false, error: (err as Error).message };
  }
}
