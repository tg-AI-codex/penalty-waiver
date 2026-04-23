import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db, schema } from '@/db/client';
import { currentUser } from '@/lib/auth';
import { isCitationUnlocked } from '@/lib/orders';
import { renderTbdPdf } from '@/lib/pdf/render';

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/citations/:id/pdf
 *
 * Returns the California TBD declaration PDF for the citation.
 * - Unauthenticated or wrong-owner requests → 404 (never leak existence).
 * - Unlocked citations → clean PDF.
 * - Not-yet-paid citations → watermarked preview PDF.
 *
 * `?preview=1` always returns the preview watermark, regardless of unlock
 * state. Useful for the "before you pay, see what it looks like" view.
 */
export async function GET(
  request: Request,
  { params }: RouteContext,
): Promise<Response> {
  const { id } = await params;
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const [citation] = await db
    .select()
    .from(schema.citations)
    .where(and(eq(schema.citations.id, id), eq(schema.citations.userId, user.id)))
    .limit(1);

  if (!citation) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const url = new URL(request.url);
  const forcePreview = url.searchParams.get('preview') === '1';
  const unlocked = await isCitationUnlocked(id);
  const preview = forcePreview || !unlocked;

  const buffer = await renderTbdPdf({
    citation,
    defendant: { fullName: user.fullName, email: user.email },
    preview,
  });

  const stableName = citation.citationNumber
    ? `CA_TBD_${citation.citationNumber.replace(/[^\w-]/g, '_')}.pdf`
    : `CA_TBD_${id.slice(0, 8)}.pdf`;
  const disposition = preview ? 'inline' : 'attachment';

  const blob = new Blob([new Uint8Array(buffer)], { type: 'application/pdf' });

  return new Response(blob, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `${disposition}; filename="${stableName}"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
