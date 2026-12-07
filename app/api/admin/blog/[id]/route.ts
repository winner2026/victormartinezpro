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

const updatePostSchema = z.object({
  title: z.string().trim().min(3).optional(),
  slug: z.string().trim().min(2).optional(),
  description: z.string().trim().max(400).optional(),
  category: z.string().trim().min(2).max(80).optional(),
  author: z.string().trim().min(2).max(80).optional(),
  content: z.string().trim().min(10).optional(),
  published: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureBlogPostsTable();
    const { id } = await context.params;
    const existing = await prisma.blogPost.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ error: 'Artículo no encontrado' }, { status: 404 });
    }

    const body = await req.json();
    const parsed = updatePostSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Datos inválidos' },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const nextSlug = data.slug ? slugifyTitle(data.slug) || existing.slug : existing.slug;
    const nextContent = data.content ?? existing.content;

    const post = await prisma.blogPost.update({
      where: { id },
      data: {
        title: data.title ?? existing.title,
        slug: nextSlug,
        description: data.description ?? existing.description,
        category: data.category ?? existing.category,
        author: data.author ?? existing.author,
        content: nextContent,
        readingTime: estimateReadingTime(nextContent),
        published: data.published ?? existing.published,
      },
    });

    revalidatePath('/blog');
    revalidatePath(`/blog/${existing.slug}`);
    revalidatePath(`/blog/${post.slug}`);
    revalidatePath('/sitemap.xml');

    return NextResponse.json({ post });
  } catch (error) {
    console.error('[ADMIN_BLOG_PATCH]', error);
    return NextResponse.json(
      { error: 'Error al actualizar el artículo' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureBlogPostsTable();
    const { id } = await context.params;
    const existing = await prisma.blogPost.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ error: 'Artículo no encontrado' }, { status: 404 });
    }

    await prisma.blogPost.delete({ where: { id } });

    revalidatePath('/blog');
    revalidatePath(`/blog/${existing.slug}`);
    revalidatePath('/sitemap.xml');

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[ADMIN_BLOG_DELETE]', error);
    return NextResponse.json(
      { error: 'Error al eliminar el artículo' },
      { status: 500 }
    );
  }
}
