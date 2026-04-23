import { NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { fulfillOrder, markOrderFailed } from '@/lib/orders';
import { getStripe } from '@/lib/stripe';

/**
 * Stripe webhook handler.
 *
 * We verify the Stripe signature with STRIPE_WEBHOOK_SECRET, then dispatch on
 * the event type. Only the happy-path events that affect fulfillment are
 * handled explicitly; everything else is acknowledged with 200 OK so Stripe
 * doesn't retry indefinitely.
 *
 * The raw body is required for signature verification — Next's App Router
 * gives it to us via `request.text()` (it doesn't parse JSON for us here).
 */
export async function POST(request: Request): Promise<NextResponse> {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: 'Webhook not configured' },
      { status: 500 },
    );
  }

  const signature = request.headers.get('stripe-signature');
  if (!signature) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  const raw = await request.text();

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(raw, signature, secret);
  } catch (err) {
    console.error('[stripe/webhook] signature verification failed', err);
    return NextResponse.json(
      { error: 'Signature verification failed' },
      { status: 400 },
    );
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.id && session.payment_status === 'paid') {
          await fulfillOrder({
            stripeCheckoutSessionId: session.id,
            stripePaymentIntentId:
              typeof session.payment_intent === 'string'
                ? session.payment_intent
                : (session.payment_intent?.id ?? ''),
          });
        }
        break;
      }
      case 'checkout.session.async_payment_succeeded': {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.id) {
          await fulfillOrder({
            stripeCheckoutSessionId: session.id,
            stripePaymentIntentId:
              typeof session.payment_intent === 'string'
                ? session.payment_intent
                : (session.payment_intent?.id ?? ''),
          });
        }
        break;
      }
      case 'checkout.session.async_payment_failed':
      case 'checkout.session.expired': {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.id) await markOrderFailed(session.id);
        break;
      }
      default:
        break;
    }
  } catch (err) {
    console.error(`[stripe/webhook] handler for ${event.type} failed`, err);
    return NextResponse.json({ error: 'Handler failure' }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
