import 'server-only';
import { and, eq } from 'drizzle-orm';
import { db, schema } from '@/db/client';
import type { Order } from '@/db/schema';
import { PDF_UNLOCK } from './pricing';

export async function isCitationUnlocked(citationId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: schema.pdfUnlocks.id })
    .from(schema.pdfUnlocks)
    .where(eq(schema.pdfUnlocks.citationId, citationId))
    .limit(1);
  return Boolean(row);
}

export async function getPendingOrderForCitation(
  citationId: string,
  userId: string,
): Promise<Order | null> {
  const [row] = await db
    .select()
    .from(schema.orders)
    .where(
      and(
        eq(schema.orders.citationId, citationId),
        eq(schema.orders.userId, userId),
        eq(schema.orders.status, 'pending'),
      ),
    )
    .limit(1);
  return row ?? null;
}

export async function createPendingOrder(input: {
  userId: string;
  citationId: string;
}): Promise<Order> {
  const [row] = await db
    .insert(schema.orders)
    .values({
      userId: input.userId,
      citationId: input.citationId,
      productKind: PDF_UNLOCK.productKind,
      amountCents: PDF_UNLOCK.amountCents,
      currency: PDF_UNLOCK.currency,
      status: 'pending',
    })
    .returning();
  return row;
}

/**
 * Attach a Stripe Checkout Session id to an order. Called right after we
 * create the session at Stripe so we can reconcile webhook events later.
 */
export async function linkCheckoutSession(
  orderId: string,
  stripeCheckoutSessionId: string,
): Promise<void> {
  await db
    .update(schema.orders)
    .set({
      stripeCheckoutSessionId,
      updatedAt: new Date(),
    })
    .where(eq(schema.orders.id, orderId));
}

/**
 * Mark an order as paid and grant the unlock. Idempotent — safe to call
 * multiple times with the same payment intent (webhook retries).
 */
export async function fulfillOrder(input: {
  stripeCheckoutSessionId: string;
  stripePaymentIntentId: string;
}): Promise<{ fulfilled: boolean; citationId: string | null }> {
  const [order] = await db
    .select()
    .from(schema.orders)
    .where(eq(schema.orders.stripeCheckoutSessionId, input.stripeCheckoutSessionId))
    .limit(1);

  if (!order) return { fulfilled: false, citationId: null };

  if (order.status === 'paid') {
    return { fulfilled: true, citationId: order.citationId };
  }

  await db.transaction(async (tx) => {
    await tx
      .update(schema.orders)
      .set({
        status: 'paid',
        stripePaymentIntentId: input.stripePaymentIntentId,
        updatedAt: new Date(),
      })
      .where(eq(schema.orders.id, order.id));

    await tx
      .insert(schema.pdfUnlocks)
      .values({ citationId: order.citationId, orderId: order.id })
      .onConflictDoNothing({ target: schema.pdfUnlocks.citationId });
  });

  return { fulfilled: true, citationId: order.citationId };
}

export async function markOrderFailed(stripeCheckoutSessionId: string): Promise<void> {
  await db
    .update(schema.orders)
    .set({ status: 'failed', updatedAt: new Date() })
    .where(eq(schema.orders.stripeCheckoutSessionId, stripeCheckoutSessionId));
}

export async function listOrdersForCitation(citationId: string): Promise<Order[]> {
  return db
    .select()
    .from(schema.orders)
    .where(eq(schema.orders.citationId, citationId));
}
