import 'server-only';
import { db, schema } from '@/db/client';

export type AuditTargetType = 'citation' | 'user' | 'order';

export interface WriteAuditInput {
  actorId: string | null;
  action: string;
  targetType: AuditTargetType;
  targetId: string | null;
  details?: Record<string, unknown>;
}

/**
 * Append-only audit log for staff/admin actions. Caller is responsible for
 * writing at the point of mutation so the entry is naturally co-transacted
 * with the change the human asked for.
 */
export async function writeAudit(input: WriteAuditInput): Promise<void> {
  await db.insert(schema.auditLog).values({
    actorId: input.actorId ?? null,
    action: input.action,
    targetType: input.targetType,
    targetId: input.targetId,
    details: input.details ? JSON.stringify(input.details) : null,
  });
}
