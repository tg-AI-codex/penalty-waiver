import { promises as fs } from 'fs';
import path from 'path';
import { getDocumentForUser } from '@/lib/citations/actions';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const doc = await getDocumentForUser(id).catch(() => null);
  if (!doc) return new Response('Not found', { status: 404 });

  try {
    const data = await fs.readFile(doc.filePath);
    return new Response(new Uint8Array(data), {
      status: 200,
      headers: {
        'Content-Type': doc.mimeType,
        'Content-Length': String(data.byteLength),
        'Content-Disposition': `inline; filename="${encodeURIComponent(
          path.basename(doc.originalName),
        )}"`,
        'Cache-Control': 'private, max-age=0, must-revalidate',
      },
    });
  } catch {
    return new Response('File unavailable', { status: 410 });
  }
}
