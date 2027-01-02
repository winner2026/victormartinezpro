import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import BrandHeader from '@/components/BrandHeader';
import { getAllPostSlugs, getPostBySlug } from '@/lib/blog/posts';

export const revalidate = 60;

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getAllPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return {
      title: 'Artículo no encontrado | Víctor Martínez',
    };
  }

  return {
    title: `${post.title} | Víctor Martínez`,
    description: post.description,
    alternates: {
      canonical: `https://victormartinezpro.com/blog/${post.slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.date,
      authors: [post.author],
      url: `https://victormartinezpro.com/blog/${post.slug}`,
    },
  };
}

function formatDate(dateStr: string): string {
  const date = new Date(`${dateStr}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

const mdxComponents = {
  h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2
      className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-10 mb-4"
      {...props}
    />
  ),
  h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3
      className="text-xl font-bold tracking-tight text-amber-400 mt-8 mb-3"
      {...props}
    />
  ),
  p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p className="text-slate-300 text-base sm:text-lg leading-relaxed mb-5" {...props} />
  ),
  ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
    <ul className="list-disc pl-6 space-y-2 text-slate-300 text-base sm:text-lg mb-6" {...props} />
  ),
  ol: (props: React.HTMLAttributes<HTMLOListElement>) => (
    <ol className="list-decimal pl-6 space-y-2 text-slate-300 text-base sm:text-lg mb-6" {...props} />
  ),
  li: (props: React.HTMLAttributes<HTMLLIElement>) => (
    <li className="leading-relaxed" {...props} />
  ),
  blockquote: (props: React.HTMLAttributes<HTMLQuoteElement>) => (
    <blockquote
      className="border-l-4 border-amber-400 bg-[#0A0C10] px-6 py-4 rounded-r-2xl my-6 text-slate-200 italic"
      {...props}
    />
  ),
  strong: (props: React.HTMLAttributes<HTMLElement>) => (
    <strong className="font-bold text-white" {...props} />
  ),
  a: ({ href = '#', ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => {
    const isInternal = href.startsWith('/');
    if (isInternal) {
      return (
        <Link
          href={href}
          className="text-amber-400 underline underline-offset-4 hover:text-amber-300 transition-colors"
          {...props}
        />
      );
    }
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-amber-400 underline underline-offset-4 hover:text-amber-300 transition-colors"
        {...props}
      />
    );
  },
  code: (props: React.HTMLAttributes<HTMLElement>) => (
    <code className="px-1.5 py-0.5 rounded bg-white/10 text-amber-300 text-sm" {...props} />
  ),
  img: ({ src = '', alt = '', ...props }: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <figure className="my-8">
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="w-full h-auto rounded-2xl border border-white/10 bg-[#0A0C10]"
        {...props}
      />
      {alt ? (
        <figcaption className="mt-2 text-center text-xs text-slate-400">
          {alt}
        </figcaption>
      ) : null}
    </figure>
  ),
  hr: () => <hr className="border-white/10 my-10" />,
  table: (props: React.TableHTMLAttributes<HTMLTableElement>) => (
    <div className="my-8 w-full overflow-x-auto rounded-2xl border border-white/10 bg-[#0A0C10]">
      <table className="w-full border-collapse text-left text-sm sm:text-base" {...props} />
    </div>
  ),
  thead: (props: React.HTMLAttributes<HTMLTableSectionElement>) => (
    <thead className="bg-amber-400/10 text-amber-300 border-b border-white/10" {...props} />
  ),
  tbody: (props: React.HTMLAttributes<HTMLTableSectionElement>) => (
    <tbody className="divide-y divide-white/10" {...props} />
  ),
  tr: (props: React.HTMLAttributes<HTMLTableRowElement>) => (
    <tr className="hover:bg-white/[0.02] transition-colors" {...props} />
  ),
  th: (props: React.ThHTMLAttributes<HTMLTableCellElement>) => (
    <th className="px-4 py-3 font-bold text-xs sm:text-sm uppercase tracking-wider" {...props} />
  ),
  td: (props: React.TdHTMLAttributes<HTMLTableCellElement>) => (
    <td className="px-4 py-3.5 text-slate-300 align-top" {...props} />
  ),
};

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#050505] text-white font-sans selection:bg-amber-400 selection:text-black">
      <BrandHeader activePath="/blog" />

      <article className="max-w-3xl mx-auto px-6 pt-12 pb-20">
        {/* Volver al blog */}
        <div className="mb-8">
          <Link
            href="/blog"
            className="text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-amber-400 transition-colors"
          >
            ← Volver al blog
          </Link>
        </div>

        {/* Meta y Título */}
        <header className="space-y-5 pb-8 border-b border-white/10">
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-wider">
            <span className="px-3 py-1 rounded-full bg-amber-400/10 text-amber-400 border border-amber-400/20">
              {post.category}
            </span>
            <span className="text-slate-400">{post.readingTime}</span>
            <span className="text-slate-600">•</span>
            <time dateTime={post.date} className="text-slate-400">
              {formatDate(post.date)}
            </time>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            {post.title}
          </h1>

          {post.description ? (
            <p className="text-slate-300 text-lg leading-relaxed">{post.description}</p>
          ) : null}

          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Por <span className="text-white">{post.author}</span>
          </p>
        </header>

        {/* Contenido MDX */}
        <div className="pt-8">
          <MDXRemote
            source={post.content}
            components={mdxComponents}
            options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
          />
        </div>

        {/* CTA final */}
        <aside className="mt-14 p-6 sm:p-8 rounded-3xl bg-[#0A0C10] border border-amber-400/30 space-y-4">
          <span className="text-xs font-black uppercase tracking-widest text-amber-400">
            Siguiente paso práctico
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            ¿Quieres dominar tus respuestas y negociar con mayor autoridad?
          </h2>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Explora los manuales prácticos diseñados para reuniones, negociaciones y conversaciones profesionales de alto impacto.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              href="/protocolo-de-respuestas-inteligentes"
              className="px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-black uppercase tracking-wider transition-colors"
            >
              Ver Protocolo de Respuestas
            </Link>
            <Link
              href="/libros"
              className="px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white text-xs font-bold uppercase tracking-wider transition-colors"
            >
              Explorar Libros
            </Link>
          </div>
        </aside>
      </article>

      {/* Footer legal */}
      <footer className="border-t border-white/10 py-8 px-6 text-center text-xs text-slate-500 space-y-2">
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/blog" className="hover:text-white transition-colors">Blog</Link>
          <Link href="/libros" className="hover:text-white transition-colors">Libros</Link>
          <Link href="/contacto" className="hover:text-white transition-colors">Contacto</Link>
          <Link href="/terminos" className="hover:text-white transition-colors">Términos de Servicio</Link>
          <Link href="/privacidad" className="hover:text-white transition-colors">Aviso de Privacidad</Link>
          <Link href="/reembolsos" className="hover:text-white transition-colors">Política de Reembolsos</Link>
        </div>
        <p>© {new Date().getFullYear()} Víctor Martínez. Todos los derechos reservados.</p>
      </footer>
    </main>
  );
}
