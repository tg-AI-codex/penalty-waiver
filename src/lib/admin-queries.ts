import 'server-only';
import { and, count, desc, eq, ilike, or, sql, sum } from 'drizzle-orm';
import { db, schema } from '@/db/client';
import type { Citation, CitationStatus, Order, User } from '@/db/schema';

export interface AdminOverviewSummary {
  totalUsers: number;
  totalCitations: number;
  citationsByStatus: Array<{ status: CitationStatus; count: number }>;
  revenueCentsLast30Days: number;
  paidOrdersLast30Days: number;
  pendingOrders: number;
  recentSignups: Array<Pick<User, 'id' | 'email' | 'fullName' | 'createdAt'>>;
}

export async function fetchAdminOverview(): Promise<AdminOverviewSummary> {
  const [userCountRow] = await db.select({ n: count() }).from(schema.users);
  const [citationCountRow] = await db.select({ n: count() }).from(schema.citations);

  const statusRows = await db
    .select({
      status: schema.citations.status,
      n: count(),
    })
    .from(schema.citations)
    .groupBy(schema.citations.status);

  const [revenueRow] = await db
    .select({
      total: sum(schema.orders.amountCents).mapWith(Number),
      n: count(),
    })
    .from(schema.orders)
    .where(
      and(
        eq(schema.orders.status, 'paid'),
        sql`${schema.orders.updatedAt} >= now() - interval '30 days'`,
      ),
    );

  const [pendingRow] = await db
    .select({ n: count() })
    .from(schema.orders)
    .where(eq(schema.orders.status, 'pending'));

  const recentSignups = await db
    .select({
      id: schema.users.id,
      email: schema.users.email,
      fullName: schema.users.fullName,
      createdAt: schema.users.createdAt,
    })
    .from(schema.users)
    .orderBy(desc(schema.users.createdAt))
    .limit(5);

  return {
    totalUsers: Number(userCountRow?.n ?? 0),
    totalCitations: Number(citationCountRow?.n ?? 0),
    citationsByStatus: statusRows.map((r) => ({
      status: r.status,
      count: Number(r.n),
    })),
    revenueCentsLast30Days: Number(revenueRow?.total ?? 0),
    paidOrdersLast30Days: Number(revenueRow?.n ?? 0),
    pendingOrders: Number(pendingRow?.n ?? 0),
    recentSignups,
  };
}

export interface AdminCitationListFilters {
  status?: CitationStatus | 'all';
  search?: string;
  limit?: number;
}

export interface AdminCitationListRow {
  citation: Citation;
  userEmail: string;
  userFullName: string;
}

export async function listCitationsForAdmin(
  filters: AdminCitationListFilters = {},
): Promise<AdminCitationListRow[]> {
  const clauses = [] as Array<ReturnType<typeof eq>>;
  if (filters.status && filters.status !== 'all') {
    clauses.push(eq(schema.citations.status, filters.status));
  }
  if (filters.search) {
    const s = `%${filters.search}%`;
    clauses.push(
      or(
        ilike(schema.citations.citationNumber, s),
        ilike(schema.users.email, s),
        ilike(schema.users.fullName, s),
        ilike(schema.citations.violationCode, s),
      )!,
    );
  }

  const rows = await db
    .select({
      citation: schema.citations,
      userEmail: schema.users.email,
      userFullName: schema.users.fullName,
    })
    .from(schema.citations)
    .innerJoin(schema.users, eq(schema.citations.userId, schema.users.id))
    .where(clauses.length ? and(...clauses) : undefined)
    .orderBy(desc(schema.citations.updatedAt))
    .limit(filters.limit ?? 100);

  return rows;
}

export async function getCitationForAdmin(id: string) {
  const [row] = await db
    .select({
      citation: schema.citations,
      user: schema.users,
    })
    .from(schema.citations)
    .innerJoin(schema.users, eq(schema.citations.userId, schema.users.id))
    .where(eq(schema.citations.id, id))
    .limit(1);

  if (!row) return null;

  const [documents, history, orders] = await Promise.all([
    db
      .select()
      .from(schema.citationDocuments)
      .where(eq(schema.citationDocuments.citationId, id))
      .orderBy(desc(schema.citationDocuments.uploadedAt)),
    db
      .select()
      .from(schema.statusHistory)
      .where(eq(schema.statusHistory.citationId, id))
      .orderBy(desc(schema.statusHistory.changedAt)),
    db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.citationId, id))
      .orderBy(desc(schema.orders.createdAt)),
  ]);

  return { ...row, documents, history, orders };
}

export interface AdminUserListRow extends Pick<User, 'id' | 'email' | 'fullName' | 'role' | 'createdAt' | 'preferredLanguage'> {
  citationCount: number;
}

export async function listUsersForAdmin(search?: string): Promise<AdminUserListRow[]> {
  const clauses = [] as Array<ReturnType<typeof eq>>;
  if (search) {
    const s = `%${search}%`;
    clauses.push(or(ilike(schema.users.email, s), ilike(schema.users.fullName, s))!);
  }

  const rows = await db
    .select({
      id: schema.users.id,
      email: schema.users.email,
      fullName: schema.users.fullName,
      role: schema.users.role,
      createdAt: schema.users.createdAt,
      preferredLanguage: schema.users.preferredLanguage,
      citationCount: count(schema.citations.id).mapWith(Number),
    })
    .from(schema.users)
    .leftJoin(schema.citations, eq(schema.citations.userId, schema.users.id))
    .where(clauses.length ? and(...clauses) : undefined)
    .groupBy(schema.users.id)
    .orderBy(desc(schema.users.createdAt))
    .limit(200);

  return rows;
}

export interface AdminOrderListRow {
  order: Order;
  userEmail: string;
  citationNumber: string | null;
}

export async function listOrdersForAdmin(): Promise<AdminOrderListRow[]> {
  return db
    .select({
      order: schema.orders,
      userEmail: schema.users.email,
      citationNumber: schema.citations.citationNumber,
    })
    .from(schema.orders)
    .innerJoin(schema.users, eq(schema.orders.userId, schema.users.id))
    .innerJoin(schema.citations, eq(schema.orders.citationId, schema.citations.id))
    .orderBy(desc(schema.orders.createdAt))
    .limit(200);
}

export interface AdminAuditRow {
  id: string;
  actorEmail: string | null;
  action: string;
  targetType: string;
  targetId: string | null;
  details: string | null;
  createdAt: Date;
}

export async function listAuditLog(limit: number = 200): Promise<AdminAuditRow[]> {
  const rows = await db
    .select({
      id: schema.auditLog.id,
      actorEmail: schema.users.email,
      action: schema.auditLog.action,
      targetType: schema.auditLog.targetType,
      targetId: schema.auditLog.targetId,
      details: schema.auditLog.details,
      createdAt: schema.auditLog.createdAt,
    })
    .from(schema.auditLog)
    .leftJoin(schema.users, eq(schema.auditLog.actorId, schema.users.id))
    .orderBy(desc(schema.auditLog.createdAt))
    .limit(limit);

  return rows;
}
