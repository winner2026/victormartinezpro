import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { prisma } from '@/infrastructure/db/client';
import { ensureBlogPostsTable, estimateReadingTime } from '@/lib/blog/db';

export interface BlogPostMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: string;
  readingTime: string;
  author: string;
  published: boolean;
  coverImage?: string;
}

export interface BlogPost extends BlogPostMeta {
  content: string;
}

const BLOG_DIR = path.join(process.cwd(), 'content', 'blog');

function parseLocalPostFile(filename: string): BlogPost | null {
  const slug = filename.replace(/\.(mdx|md)$/i, '');
  const fullPath = path.join(BLOG_DIR, filename);
  const raw = fs.readFileSync(fullPath, 'utf8');
  const { data, content } = matter(raw);

  if (data.published === false) {
    return null;
  }

  return {
    slug,
    title: typeof data.title === 'string' ? data.title : slug,
    description: typeof data.description === 'string' ? data.description : '',
    date: typeof data.date === 'string' ? data.date : new Date().toISOString().slice(0, 10),
    category: typeof data.category === 'string' ? data.category : 'Oratoria y Autoridad',
    readingTime:
      typeof data.readingTime === 'string'
        ? data.readingTime
        : estimateReadingTime(content),
    author: typeof data.author === 'string' ? data.author : 'Víctor Martínez',
    published: true,
    coverImage: typeof data.coverImage === 'string' ? data.coverImage : undefined,
    content,
  };
}

function getLocalPosts(): BlogPost[] {
  if (!fs.existsSync(BLOG_DIR)) {
    return [];
  }

  const files = fs
    .readdirSync(BLOG_DIR)
    .filter((file) => /\.(mdx|md)$/i.test(file));

  return files
    .map((file) => parseLocalPostFile(file))
    .filter((post): post is BlogPost => post !== null);
}

async function getDatabasePosts(): Promise<BlogPost[]> {
  try {
    await ensureBlogPostsTable();
    const rows = await prisma.blogPost.findMany({
      where: { published: true },
      orderBy: { publishedAt: 'desc' },
    });

    return rows.map((row) => ({
      slug: row.slug,
      title: row.title,
      description: row.description,
      date: row.publishedAt.toISOString().slice(0, 10),
      category: row.category,
      readingTime: row.readingTime,
      author: row.author,
      published: row.published,
      content: row.content,
    }));
  } catch {
    return [];
  }
}

export async function getAllPosts(): Promise<BlogPostMeta[]> {
  const [dbPosts, localPosts] = await Promise.all([
    getDatabasePosts(),
    Promise.resolve(getLocalPosts()),
  ]);

  const bySlug = new Map<string, BlogPost>();
  for (const post of localPosts) {
    bySlug.set(post.slug, post);
  }
  for (const post of dbPosts) {
    bySlug.set(post.slug, post);
  }

  return Array.from(bySlug.values())
    .map(({ content: _content, ...meta }) => meta)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const safeSlug = path.basename(slug);

  try {
    await ensureBlogPostsTable();
    const row = await prisma.blogPost.findUnique({
      where: { slug: safeSlug },
    });
    if (row && row.published) {
      return {
        slug: row.slug,
        title: row.title,
        description: row.description,
        date: row.publishedAt.toISOString().slice(0, 10),
        category: row.category,
        readingTime: row.readingTime,
        author: row.author,
        published: row.published,
        content: row.content,
      };
    }
  } catch {
    // Fallback to local MDX files when DB is unavailable
  }

  if (!fs.existsSync(BLOG_DIR)) {
    return null;
  }

  for (const filename of [`${safeSlug}.mdx`, `${safeSlug}.md`]) {
    const fullPath = path.join(BLOG_DIR, filename);
    if (fs.existsSync(fullPath)) {
      return parseLocalPostFile(filename);
    }
  }

  return null;
}

export async function getAllPostSlugs(): Promise<string[]> {
  const posts = await getAllPosts();
  return posts.map((post) => post.slug);
}
