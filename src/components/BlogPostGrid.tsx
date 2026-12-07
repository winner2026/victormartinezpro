"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import type { BlogPostMeta } from "@/lib/blog/posts";

interface BlogPostGridProps {
  posts: BlogPostMeta[];
}

function formatDate(dateStr: string): string {
  const date = new Date(`${dateStr}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function BlogPostGrid({ posts }: BlogPostGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("Todas");
  const [query, setQuery] = useState<string>("");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(posts.map((p) => p.category)));
    return ["Todas", ...unique];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCategory =
        selectedCategory === "Todas" || post.category === selectedCategory;
      const matchesQuery =
        !normalizedQuery ||
        post.title.toLowerCase().includes(normalizedQuery) ||
        post.description.toLowerCase().includes(normalizedQuery) ||
        post.category.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [posts, selectedCategory, query]);

  if (posts.length === 0) {
    return (
      <div className="p-8 rounded-3xl bg-[#0A0C10] border border-white/10 text-slate-400">
        Aún no hay artículos publicados.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Filtros por categoría y buscador */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                  active
                    ? "bg-amber-400 text-black font-black"
                    : "bg-[#0A0C10] text-slate-300 border border-white/10 hover:border-amber-400/40 hover:text-white"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar artículo..."
          aria-label="Buscar artículo en el blog"
          className="w-full md:w-64 px-4 py-2.5 rounded-xl bg-[#0A0C10] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
        />
      </div>

      {/* Grilla de artículos */}
      {filteredPosts.length === 0 ? (
        <div className="p-8 rounded-3xl bg-[#0A0C10] border border-white/10 text-slate-400 text-sm">
          No se encontraron artículos para esa categoría o búsqueda.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredPosts.map((post) => (
            <article
              key={post.slug}
              className="group p-6 sm:p-8 rounded-3xl bg-[#0A0C10] border border-white/10 hover:border-amber-400/40 transition-colors flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-wider">
                  <span className="px-3 py-1 rounded-full bg-amber-400/10 text-amber-400 border border-amber-400/20">
                    {post.category}
                  </span>
                  <span className="text-slate-400">{post.readingTime}</span>
                </div>

                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white group-hover:text-amber-400 transition-colors">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>

                <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                  {post.description}
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                <Link
                  href={`/blog/${post.slug}`}
                  className="font-black uppercase tracking-wider text-amber-400 hover:text-amber-300 transition-colors"
                >
                  Leer artículo →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
