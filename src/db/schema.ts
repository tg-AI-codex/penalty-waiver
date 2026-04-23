import { pgTable, text, timestamp, uuid, integer, pgEnum, date, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

/**
 * California traffic citation appeal lifecycle.
 * Grounded in CVC § 40902 (Trial by Written Declaration) and CVC § 40903
 * (contest by written declaration). Includes post-judgment paths:
 * trial de novo (CVC § 40902(d)) and appellate division review.
 */
export const citationStatusEnum = pgEnum('citation_status', [
  'draft',
  'info_complete',
  'appeal_generated',
  'submitted_tbd',
  'submitted_arraignment',
  'pending_court_response',
  'hearing_scheduled',
  'trial_de_novo_requested',
  'dismissed',
  'reduced',
  'traffic_school_granted',
  'guilty_upheld',
  'appealed_to_appellate',
  'closed',
]);

export const documentKindEnum = pgEnum('document_kind', [
  'citation_photo',
  'evidence',
  'court_letter',
  'appeal_draft',
  'submitted_appeal',
  'other',
]);

export const userRoleEnum = pgEnum('user_role', ['user', 'staff', 'admin']);

export const orderStatusEnum = pgEnum('order_status', [
  'pending',
  'paid',
  'failed',
  'refunded',
]);

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  fullName: text('full_name').notNull(),
  preferredLanguage: text('preferred_language').notNull().default('zh-CN'),
  role: userRoleEnum('role').notNull().default('user'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable(
  'sessions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull().unique(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    userIdx: index('sessions_user_id_idx').on(t.userId),
  }),
);

export const citations = pgTable(
  'citations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),

    // Status tracking
    status: citationStatusEnum('status').notNull().default('draft'),

    // Core citation fields (from the physical ticket)
    citationNumber: text('citation_number'),
    violationCode: text('violation_code'),
    violationDescription: text('violation_description'),
    violationDate: date('violation_date'),
    violationTime: text('violation_time'),
    violationLocation: text('violation_location'),

    // Issuing officer / agency
    officerName: text('officer_name'),
    officerBadge: text('officer_badge'),
    agency: text('agency'),

    // Court info
    courtName: text('court_name'),
    courtAddress: text('court_address'),

    // Financial
    fineAmount: integer('fine_amount_cents'),
    dueDate: date('due_date'),

    // Vehicle
    licensePlate: text('license_plate'),
    vehicleMake: text('vehicle_make'),
    vehicleModel: text('vehicle_model'),
    driverLicenseNumber: text('driver_license_number'),

    notes: text('notes'),

    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    userIdx: index('citations_user_id_idx').on(t.userId),
    statusIdx: index('citations_status_idx').on(t.status),
  }),
);

export const citationDocuments = pgTable(
  'citation_documents',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    citationId: uuid('citation_id').notNull().references(() => citations.id, { onDelete: 'cascade' }),
    kind: documentKindEnum('kind').notNull(),
    filePath: text('file_path').notNull(),
    originalName: text('original_name').notNull(),
    mimeType: text('mime_type').notNull(),
    fileSize: integer('file_size').notNull(),
    uploadedAt: timestamp('uploaded_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    citationIdx: index('citation_documents_citation_id_idx').on(t.citationId),
  }),
);

export const statusHistory = pgTable(
  'status_history',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    citationId: uuid('citation_id').notNull().references(() => citations.id, { onDelete: 'cascade' }),
    fromStatus: citationStatusEnum('from_status'),
    toStatus: citationStatusEnum('to_status').notNull(),
    note: text('note'),
    changedAt: timestamp('changed_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    citationIdx: index('status_history_citation_id_idx').on(t.citationId),
  }),
);

export const orders = pgTable(
  'orders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    citationId: uuid('citation_id').notNull().references(() => citations.id, { onDelete: 'cascade' }),

    // What was purchased. For MVP we sell one product: a PDF unlock.
    productKind: text('product_kind').notNull().default('pdf_unlock'),

    amountCents: integer('amount_cents').notNull(),
    currency: text('currency').notNull().default('usd'),

    status: orderStatusEnum('status').notNull().default('pending'),

    // Stripe references. Nullable until Stripe assigns them.
    stripeCheckoutSessionId: text('stripe_checkout_session_id').unique(),
    stripePaymentIntentId: text('stripe_payment_intent_id'),

    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    userIdx: index('orders_user_id_idx').on(t.userId),
    citationIdx: index('orders_citation_id_idx').on(t.citationId),
    statusIdx: index('orders_status_idx').on(t.status),
  }),
);

/**
 * Tracks which citations have their clean (non-watermarked) PDF unlocked.
 * Unique on citationId — a citation is either unlocked or not.
 */
export const pdfUnlocks = pgTable('pdf_unlocks', {
  id: uuid('id').primaryKey().defaultRandom(),
  citationId: uuid('citation_id')
    .notNull()
    .unique()
    .references(() => citations.id, { onDelete: 'cascade' }),
  orderId: uuid('order_id').references(() => orders.id, { onDelete: 'set null' }),
  unlockedAt: timestamp('unlocked_at', { withTimezone: true }).notNull().defaultNow(),
});

export const auditLog = pgTable(
  'audit_log',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    actorId: uuid('actor_id').references(() => users.id, { onDelete: 'set null' }),
    action: text('action').notNull(),
    targetType: text('target_type').notNull(),
    targetId: uuid('target_id'),
    details: text('details'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    actorIdx: index('audit_log_actor_id_idx').on(t.actorId),
    targetIdx: index('audit_log_target_idx').on(t.targetType, t.targetId),
    createdIdx: index('audit_log_created_at_idx').on(t.createdAt),
  }),
);

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  citations: many(citations),
  orders: many(orders),
}));

export const citationsRelations = relations(citations, ({ one, many }) => ({
  user: one(users, { fields: [citations.userId], references: [users.id] }),
  documents: many(citationDocuments),
  history: many(statusHistory),
  orders: many(orders),
  unlock: one(pdfUnlocks, { fields: [citations.id], references: [pdfUnlocks.citationId] }),
}));

export const citationDocumentsRelations = relations(citationDocuments, ({ one }) => ({
  citation: one(citations, { fields: [citationDocuments.citationId], references: [citations.id] }),
}));

export const statusHistoryRelations = relations(statusHistory, ({ one }) => ({
  citation: one(citations, { fields: [statusHistory.citationId], references: [citations.id] }),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  citation: one(citations, { fields: [orders.citationId], references: [citations.id] }),
  unlock: one(pdfUnlocks, { fields: [orders.id], references: [pdfUnlocks.orderId] }),
}));

export const pdfUnlocksRelations = relations(pdfUnlocks, ({ one }) => ({
  citation: one(citations, { fields: [pdfUnlocks.citationId], references: [citations.id] }),
  order: one(orders, { fields: [pdfUnlocks.orderId], references: [orders.id] }),
}));

export type User = typeof users.$inferSelect;
export type Citation = typeof citations.$inferSelect;
export type CitationDocument = typeof citationDocuments.$inferSelect;
export type StatusHistory = typeof statusHistory.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type PdfUnlock = typeof pdfUnlocks.$inferSelect;
export type AuditLogEntry = typeof auditLog.$inferSelect;
export type CitationStatus = (typeof citationStatusEnum.enumValues)[number];
export type DocumentKind = (typeof documentKindEnum.enumValues)[number];
export type UserRole = (typeof userRoleEnum.enumValues)[number];
export type OrderStatus = (typeof orderStatusEnum.enumValues)[number];
