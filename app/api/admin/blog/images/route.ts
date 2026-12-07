export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { saveBlogImage } from '@/lib/blog/images';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB

function isAuthorized(req: NextRequest): boolean {
  const adminKey = req.headers.get('x-admin-key');
  const secret = process.env.ADMIN_SECRET_KEY;
  return Boolean(secret && adminKey === secret);
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'No se recibió ningún archivo de imagen.' },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Formato no soportado. Usa JPG, PNG, WebP, GIF o AVIF.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'La imagen supera el máximo de 4 MB.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const id = crypto.randomUUID();
    const safeFilename = file.name.replace(/[^a-zA-Z0-9._-]/g, '_') || 'imagen.webp';

    await saveBlogImage({
      id,
      filename: safeFilename,
      mimeType: file.type,
      data: buffer,
    });

    return NextResponse.json(
      {
        id,
        url: `/api/blog/images/${id}`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[ADMIN_BLOG_IMAGE_POST]', error);
    return NextResponse.json(
      { error: 'Error al subir la imagen.' },
      { status: 500 }
    );
  }
}
