'use server';

import 'server-only';
import { revalidatePath } from 'next/cache';
import { and, eq } from 'drizzle-orm';
import { db, schema } from '@/db/client';
import { requireAdmin, requireStaff } from '@/lib/auth';
import { writeAudit } from '@/lib/audit';
import type { CitationStatus, UserRole } from '@/db/schema';

export interface AdminActionResult {
  ok: boolean;
  error?: string;
}

/**
 * Staff override of a citation's status. Deliberately bypasses the normal
 * transition graph — when a clerk tells us the case was dismissed even
 * though our state machine doesn't allow that edge, we still need to log
 * truth. The jump is captured in the audit log and in status_history.
 */
export async function adminOverrideCitationStatus(
  citationId: string,
  toStatus: CitationStatus,
  note?: string,
): Promise<AdminActionResult> {
  try {
    const actor = await requireStaff();

    const [existing] = await db
      .select({ status: schema.citations.status })
      .from(schema.citations)
      .where(eq(schema.citations.id, citationId))
      .limit(1);
    if (!existing) return { ok: false, error: 'Citation not found' };

    if (existing.status === toStatus) {
      return { ok: false, error: 'Already in that status' };
    }

    await db.transaction(async (tx) => {
      await tx
        .update(schema.citations)
        .set({ status: toStatus, updatedAt: new Date() })
        .where(eq(schema.citations.id, citationId));

      await tx.insert(schema.statusHistory).values({
        citationId,
        fromStatus: existing.status,
        toStatus,
        note: note ?? `Staff override by ${actor.email}`,
      });

      await tx.insert(schema.auditLog).values({
        actorId: actor.id,
        action: 'citation.status_override',
        targetType: 'citation',
        targetId: citationId,
        details: JSON.stringify({
          from: existing.status,
          to: toStatus,
          note: note ?? null,
        }),
      });
    });

    revalidatePath(`/dashboard/admin/citations/${citationId}`);
    revalidatePath('/dashboard/admin/citations');
    revalidatePath('/dashboard/admin');
    return { ok: true };
  } catch (err) {
    console.error('[adminOverrideCitationStatus]', err);
    return { ok: false, error: (err as Error).message ?? 'Unknown error' };
  }
}

/**
 * Grant or revoke staff/admin privileges. Only admins may do this.
 */
export async function adminSetUserRole(
  userId: string,
  role: UserRole,
): Promise<AdminActionResult> {
  try {
    const actor = await requireAdmin();

    if (actor.id === userId && role !== 'admin') {
      return { ok: false, error: "You can't demote yourself." };
    }

    const [existing] = await db
      .select({ id: schema.users.id, email: schema.users.email, role: schema.users.role })
      .from(schema.users)
      .where(eq(schema.users.id, userId))
      .limit(1);
    if (!existing) return { ok: false, error: 'User not found' };
    if (existing.role === role) return { ok: false, error: 'Already that role' };

    await db
      .update(schema.users)
      .set({ role, updatedAt: new Date() })
      .where(eq(schema.users.id, userId));

    await writeAudit({
      actorId: actor.id,
      action: 'user.role_change',
      targetType: 'user',
      targetId: userId,
      details: { from: existing.role, to: role, email: existing.email },
    });

    revalidatePath('/dashboard/admin/users');
    return { ok: true };
  } catch (err) {
    console.error('[adminSetUserRole]', err);
    return { ok: false, error: (err as Error).message ?? 'Unknown error' };
  }
}

/**
 * Mark an order as refunded in our ledger. The actual Stripe refund is
 * expected to be triggered separately (from Stripe Dashboard or a future
 * refund button that talks to the Stripe API). This just records the
 * ledger side so the admin view reflects reality and so we can detect
 * stale entries later.
 */
export async function adminMarkOrderRefunded(
  orderId: string,
  note?: string,
): Promise<AdminActionResult> {
  try {
    const actor = await requireStaff();

    const [existing] = await db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.id, orderId))
      .limit(1);
    if (!existing) return { ok: false, error: 'Order not found' };

    if (existing.status === 'refunded') {
      return { ok: false, error: 'Order already refunded' };
    }

    await db.transaction(async (tx) => {
      await tx
        .update(schema.orders)
        .set({ status: 'refunded', updatedAt: new Date() })
        .where(eq(schema.orders.id, orderId));

      // Revoke the unlock tied to this order so the clean PDF goes back
      // behind the paywall.
      await tx
        .delete(schema.pdfUnlocks)
        .where(
          and(
            eq(schema.pdfUnlocks.orderId, orderId),
            eq(schema.pdfUnlocks.citationId, existing.citationId),
          ),
        );

      await tx.insert(schema.auditLog).values({
        actorId: actor.id,
        action: 'order.refund',
        targetType: 'order',
        targetId: orderId,
        details: JSON.stringify({
          citationId: existing.citationId,
          amountCents: existing.amountCents,
          note: note ?? null,
        }),
      });
    });

    revalidatePath('/dashboard/admin/transactions');
    revalidatePath(`/dashboard/admin/citations/${existing.citationId}`);
    return { ok: true };
  } catch (err) {
    console.error('[adminMarkOrderRefunded]', err);
    return { ok: false, error: (err as Error).message ?? 'Unknown error' };
  }
}
