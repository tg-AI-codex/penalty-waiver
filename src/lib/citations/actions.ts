'use server';

import 'server-only';
import { revalidatePath } from 'next/cache';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { randomBytes } from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';
import { db, schema } from '@/db/client';
import type { Citation, CitationDocument, CitationStatus, StatusHistory } from '@/db/schema';
import { requireUser } from '@/lib/auth';
import { canTransition } from './status';

const UPLOAD_DIR = process.env.UPLOAD_DIR ?? '/var/lib/penalty-waiver/uploads';
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'application/pdf',
]);

const citationInputSchema = z.object({
  citationNumber: z.string().trim().max(60).optional().or(z.literal('')),
  violationCode: z.string().trim().max(60).optional().or(z.literal('')),
  violationDescription: z.string().trim().max(500).optional().or(z.literal('')),
  violationDate: z.string().trim().optional().or(z.literal('')),
  violationTime: z.string().trim().max(40).optional().or(z.literal('')),
  violationLocation: z.string().trim().max(300).optional().or(z.literal('')),
  officerName: z.string().trim().max(120).optional().or(z.literal('')),
  officerBadge: z.string().trim().max(60).optional().or(z.literal('')),
  agency: z.string().trim().max(120).optional().or(z.literal('')),
  courtName: z.string().trim().max(200).optional().or(z.literal('')),
  courtAddress: z.string().trim().max(300).optional().or(z.literal('')),
  fineAmount: z.string().trim().optional().or(z.literal('')),
  dueDate: z.string().trim().optional().or(z.literal('')),
  licensePlate: z.string().trim().max(20).optional().or(z.literal('')),
  vehicleMake: z.string().trim().max(60).optional().or(z.literal('')),
  vehicleModel: z.string().trim().max(60).optional().or(z.literal('')),
  driverLicenseNumber: z.string().trim().max(40).optional().or(z.literal('')),
  notes: z.string().trim().max(2000).optional().or(z.literal('')),
});

function emptyToNull<T extends Record<string, unknown>>(obj: T): T {
  const out: Record<string, unknown> = { ...obj };
  for (const k of Object.keys(out)) {
    if (out[k] === '' || out[k] === undefined) out[k] = null;
  }
  return out as T;
}

function parseFineAmount(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const cleaned = String(raw).replace(/[^0-9.]/g, '');
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.round(num * 100);
}

export interface ActionResult<T = void> {
  ok: boolean;
  error?: string;
  data?: T;
}

export async function listUserCitations(): Promise<Citation[]> {
  const user = await requireUser();
  return db
    .select()
    .from(schema.citations)
    .where(eq(schema.citations.userId, user.id))
    .orderBy(desc(schema.citations.updatedAt));
}

export async function getCitationWithDetails(id: string) {
  const user = await requireUser();
  const [citation] = await db
    .select()
    .from(schema.citations)
    .where(and(eq(schema.citations.id, id), eq(schema.citations.userId, user.id)))
    .limit(1);

  if (!citation) return null;

  const [documents, history] = await Promise.all([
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
  ]);

  return { citation, documents, history };
}

export async function createCitation(formData: FormData): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requireUser();
    const parsed = citationInputSchema.safeParse(Object.fromEntries(formData.entries()));
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };
    }
    const clean = emptyToNull(parsed.data);

    const [inserted] = await db
      .insert(schema.citations)
      .values({
        userId: user.id,
        status: 'draft',
        citationNumber: clean.citationNumber as string | null,
        violationCode: clean.violationCode as string | null,
        violationDescription: clean.violationDescription as string | null,
        violationDate: (clean.violationDate as string | null) ?? null,
        violationTime: clean.violationTime as string | null,
        violationLocation: clean.violationLocation as string | null,
        officerName: clean.officerName as string | null,
        officerBadge: clean.officerBadge as string | null,
        agency: clean.agency as string | null,
        courtName: clean.courtName as string | null,
        courtAddress: clean.courtAddress as string | null,
        fineAmount: parseFineAmount(clean.fineAmount as string | null),
        dueDate: (clean.dueDate as string | null) ?? null,
        licensePlate: clean.licensePlate as string | null,
        vehicleMake: clean.vehicleMake as string | null,
        vehicleModel: clean.vehicleModel as string | null,
        driverLicenseNumber: clean.driverLicenseNumber as string | null,
        notes: clean.notes as string | null,
      })
      .returning({ id: schema.citations.id });

    await db.insert(schema.statusHistory).values({
      citationId: inserted.id,
      fromStatus: null,
      toStatus: 'draft',
      note: 'Citation created',
    });

    const photos = formData.getAll('photos').filter((f): f is File => f instanceof File && f.size > 0);
    for (const photo of photos) {
      await saveDocument(inserted.id, photo, 'citation_photo', user.id);
    }

    revalidatePath('/dashboard');
    return { ok: true, data: { id: inserted.id } };
  } catch (err) {
    console.error('[createCitation]', err);
    return { ok: false, error: (err as Error).message ?? 'Unknown error' };
  }
}

export async function updateCitation(id: string, formData: FormData): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const [existing] = await db
      .select({ id: schema.citations.id })
      .from(schema.citations)
      .where(and(eq(schema.citations.id, id), eq(schema.citations.userId, user.id)))
      .limit(1);
    if (!existing) return { ok: false, error: 'Not found' };

    const parsed = citationInputSchema.safeParse(Object.fromEntries(formData.entries()));
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };
    const clean = emptyToNull(parsed.data);

    await db
      .update(schema.citations)
      .set({
        citationNumber: clean.citationNumber as string | null,
        violationCode: clean.violationCode as string | null,
        violationDescription: clean.violationDescription as string | null,
        violationDate: (clean.violationDate as string | null) ?? null,
        violationTime: clean.violationTime as string | null,
        violationLocation: clean.violationLocation as string | null,
        officerName: clean.officerName as string | null,
        officerBadge: clean.officerBadge as string | null,
        agency: clean.agency as string | null,
        courtName: clean.courtName as string | null,
        courtAddress: clean.courtAddress as string | null,
        fineAmount: parseFineAmount(clean.fineAmount as string | null),
        dueDate: (clean.dueDate as string | null) ?? null,
        licensePlate: clean.licensePlate as string | null,
        vehicleMake: clean.vehicleMake as string | null,
        vehicleModel: clean.vehicleModel as string | null,
        driverLicenseNumber: clean.driverLicenseNumber as string | null,
        notes: clean.notes as string | null,
        updatedAt: new Date(),
      })
      .where(eq(schema.citations.id, id));

    revalidatePath(`/dashboard/citations/${id}`);
    return { ok: true };
  } catch (err) {
    console.error('[updateCitation]', err);
    return { ok: false, error: (err as Error).message ?? 'Unknown error' };
  }
}

export async function changeCitationStatus(
  id: string,
  toStatus: CitationStatus,
  note?: string,
): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const [existing] = await db
      .select({ status: schema.citations.status })
      .from(schema.citations)
      .where(and(eq(schema.citations.id, id), eq(schema.citations.userId, user.id)))
      .limit(1);
    if (!existing) return { ok: false, error: 'Not found' };

    if (!canTransition(existing.status, toStatus)) {
      return {
        ok: false,
        error: `Cannot transition from ${existing.status} to ${toStatus}`,
      };
    }

    await db
      .update(schema.citations)
      .set({ status: toStatus, updatedAt: new Date() })
      .where(eq(schema.citations.id, id));

    await db.insert(schema.statusHistory).values({
      citationId: id,
      fromStatus: existing.status,
      toStatus,
      note: note ?? null,
    });

    revalidatePath(`/dashboard/citations/${id}`);
    revalidatePath('/dashboard');
    return { ok: true };
  } catch (err) {
    console.error('[changeCitationStatus]', err);
    return { ok: false, error: (err as Error).message ?? 'Unknown error' };
  }
}

export async function deleteCitation(id: string): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const [existing] = await db
      .select({ id: schema.citations.id })
      .from(schema.citations)
      .where(and(eq(schema.citations.id, id), eq(schema.citations.userId, user.id)))
      .limit(1);
    if (!existing) return { ok: false, error: 'Not found' };

    // Remove uploaded files on disk before cascade-deleting rows.
    const docs = await db
      .select({ filePath: schema.citationDocuments.filePath })
      .from(schema.citationDocuments)
      .where(eq(schema.citationDocuments.citationId, id));
    for (const doc of docs) {
      await fs.rm(doc.filePath, { force: true }).catch(() => undefined);
    }

    await db.delete(schema.citations).where(eq(schema.citations.id, id));
    revalidatePath('/dashboard');
    return { ok: true };
  } catch (err) {
    console.error('[deleteCitation]', err);
    return { ok: false, error: (err as Error).message ?? 'Unknown error' };
  }
}

async function saveDocument(
  citationId: string,
  file: File,
  kind: CitationDocument['kind'],
  userId: string,
): Promise<void> {
  if (file.size > MAX_FILE_SIZE) throw new Error(`File too large: ${file.name}`);
  if (!ALLOWED_MIME.has(file.type)) throw new Error(`Unsupported file type: ${file.type}`);

  const userDir = path.join(UPLOAD_DIR, userId);
  await fs.mkdir(userDir, { recursive: true, mode: 0o750 });

  const ext = path.extname(file.name) || inferExtension(file.type);
  const fileName = `${randomBytes(16).toString('hex')}${ext}`;
  const fullPath = path.join(userDir, fileName);

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(fullPath, buffer, { mode: 0o640 });

  await db.insert(schema.citationDocuments).values({
    citationId,
    kind,
    filePath: fullPath,
    originalName: file.name,
    mimeType: file.type,
    fileSize: buffer.byteLength,
  });
}

function inferExtension(mime: string): string {
  switch (mime) {
    case 'image/jpeg':
      return '.jpg';
    case 'image/png':
      return '.png';
    case 'image/webp':
      return '.webp';
    case 'image/heic':
      return '.heic';
    case 'application/pdf':
      return '.pdf';
    default:
      return '';
  }
}

export async function uploadCitationDocument(
  citationId: string,
  formData: FormData,
): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const [existing] = await db
      .select({ id: schema.citations.id })
      .from(schema.citations)
      .where(and(eq(schema.citations.id, citationId), eq(schema.citations.userId, user.id)))
      .limit(1);
    if (!existing) return { ok: false, error: 'Not found' };

    const file = formData.get('file');
    const kind = (formData.get('kind') as CitationDocument['kind']) ?? 'other';
    if (!(file instanceof File) || file.size === 0) return { ok: false, error: 'No file provided' };

    await saveDocument(citationId, file, kind, user.id);
    revalidatePath(`/dashboard/citations/${citationId}`);
    return { ok: true };
  } catch (err) {
    console.error('[uploadCitationDocument]', err);
    return { ok: false, error: (err as Error).message ?? 'Unknown error' };
  }
}

export async function getDocumentForUser(documentId: string) {
  const user = await requireUser();
  const [row] = await db
    .select({
      doc: schema.citationDocuments,
      ownerId: schema.citations.userId,
    })
    .from(schema.citationDocuments)
    .innerJoin(schema.citations, eq(schema.citationDocuments.citationId, schema.citations.id))
    .where(eq(schema.citationDocuments.id, documentId))
    .limit(1);
  if (!row || row.ownerId !== user.id) return null;
  return row.doc;
}
