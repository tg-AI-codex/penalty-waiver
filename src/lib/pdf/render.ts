import 'server-only';
import { renderToBuffer } from '@react-pdf/renderer';
import { CaliforniaTbdDocument } from './california-tbd';
import type { Citation, User } from '@/db/schema';

export interface RenderTbdInput {
  citation: Citation;
  defendant: Pick<User, 'fullName' | 'email'>;
  preview: boolean;
}

export async function renderTbdPdf(input: RenderTbdInput): Promise<Buffer> {
  return renderToBuffer(
    CaliforniaTbdDocument({
      citation: input.citation,
      defendant: input.defendant,
      preview: input.preview,
    }),
  );
}
