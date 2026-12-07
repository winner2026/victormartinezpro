export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/infrastructure/db/client';
import {
  ensureBlogPostsTable,
  estimateReadingTime,
  slugifyTitle,
} from '@/lib/blog/db';

function isAuthorized(req: NextRequest): boolean {
  const adminKey = req.headers.get('x-admin-key');
  const secret = process.env.ADMIN_SECRET_KEY;
  return Boolean(secret && adminKey === secret);
}

const createPostSchema = z.object({
  title: z.string().trim().min(3, 'El título debe tener al menos 3 caracteres'),
  slug: z.string().trim().optional(),
  description: z.string().trim().max(400).optional().default(''),
  category: z.string().trim().min(2).max(80).optional().default('Oratoria y Autoridad'),
  author: z.string().trim().min(2).max(80).optional().default('Víctor Martínez'),
  content: z.string().trim().min(10, 'El contenido es demasiado corto'),
  published: z.boolean().optional().default(true),
});

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureBlogPostsTable();
    const posts = await prisma.blogPost.findMany({
      orderBy: { updatedAt: 'desc' },
    });
    return NextResponse.json({ posts });
  } catch (error) {
    console.error('[ADMIN_BLOG_GET]', error);
    return NextResponse.json(
      { error: 'No se pudieron cargar los artículos de la base de datos' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureBlogPostsTable();
    const body = await req.json();
    const parsed = createPostSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Datos inválidos' },
        { status: 400 }
      );
    }

    const { title, description, category, author, content, published } = parsed.data;
    const baseSlug = slugifyTitle(parsed.data.slug || title) || `articulo-${Date.now()}`;

    let finalSlug = baseSlug;
    let suffix = 2;
    while (await prisma.blogPost.findUnique({ where: { slug: finalSlug } })) {
      finalSlug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    const post = await prisma.blogPost.create({
      data: {
        slug: finalSlug,
        title,
        description:
          description ||
          content
            .replace(/[#>*_`[\]]/g, '')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 160),
        category,
        author,
        readingTime: estimateReadingTime(content),
        content,
        published,
        publishedAt: new Date(),
      },
    });

    revalidatePath('/blog');
    revalidatePath(`/blog/${post.slug}`);
    revalidatePath('/sitemap.xml');

    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    console.error('[ADMIN_BLOG_POST]', error);
    return NextResponse.json(
      { error: 'Error al guardar el artículo' },
      { status: 500 }
    );
  }
}
