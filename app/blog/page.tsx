import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import BrandHeader from '@/components/BrandHeader';
import BlogPostGrid from '@/components/BlogPostGrid';
import { getAllPosts } from '@/lib/blog/posts';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Blog de Oratoria, Autoridad Vocal y Persuasión | Víctor Martínez',
  description:
    'Artículos prácticos sobre comunicación con autoridad, control vocal, respuestas inteligentes y persuasión profesional.',
  alternates: {
    canonical: 'https://victormartinezpro.com/blog',
  },
};

export default async function BlogIndexPage() {
  const posts = await getAllPosts();

  return (
    <main className="min-h-screen bg-[#050505] text-white font-sans selection:bg-amber-400 selection:text-black flex flex-col">
      <BrandHeader activePath="/blog" />

      {/* Cabecera */}
      <section className="max-w-5xl mx-auto w-full px-6 pt-14 pb-10 space-y-4">
        <span className="text-xs font-black uppercase tracking-widest text-amber-400">
          Artículos · Comunicación de Alto Impacto
        </span>
        <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white">
          BLOG DE <span className="text-amber-400">AUTORIDAD VOCAL</span>
        </h1>
        <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
          Estrategias concretas para hablar con seguridad en reuniones, responder bajo presión y defender tus ideas sin titubeos.
        </p>
      </section>

      {/* Listado y filtros de artículos */}
      <section className="max-w-5xl mx-auto w-full px-6 pb-20 flex-1">
        <BlogPostGrid posts={posts} />
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 px-6 text-center text-xs text-slate-500 space-y-2">
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/blog" className="hover:text-white transition-colors">
            Blog
          </Link>
          <Link href="/libros" className="hover:text-white transition-colors">
            Libros
          </Link>
          <Link href="/contacto" className="hover:text-white transition-colors">
            Contacto
          </Link>
          <Link href="/terminos" className="hover:text-white transition-colors">
            Términos de Servicio
          </Link>
          <Link href="/privacidad" className="hover:text-white transition-colors">
            Aviso de Privacidad
          </Link>
          <Link href="/reembolsos" className="hover:text-white transition-colors">
            Política de Reembolsos
          </Link>
        </div>
        <p>© {new Date().getFullYear()} Víctor Martínez. Todos los derechos reservados.</p>
      </footer>
    </main>
  );
}
