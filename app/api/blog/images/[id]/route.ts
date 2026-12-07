export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';
import { getBlogImageById } from '@/lib/blog/images';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const image = await getBlogImageById(id);

    if (!image) {
      return NextResponse.json({ error: 'Imagen no encontrada' }, { status: 404 });
    }

    return new NextResponse(new Uint8Array(image.data), {
      status: 200,
      headers: {
        'Content-Type': image.mimeType,
        'Content-Disposition': `inline; filename="${image.filename}"`,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error('[BLOG_IMAGE_GET]', error);
    return NextResponse.json({ error: 'Error al cargar la imagen' }, { status: 500 });
  }
}
