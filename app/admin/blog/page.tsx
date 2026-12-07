"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

interface AdminPost {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  author: string;
  readingTime: string;
  content: string;
  published: boolean;
  publishedAt: string;
  updatedAt: string;
}

const DEFAULT_CATEGORIES = [
  "Autoridad Vocal",
  "Oratoria y Reuniones",
  "Negociación y Persuasión",
  "Respuestas Inteligentes",
  "Comunicación Profesional",
];

function slugifyClient(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function AdminBlogPage() {
  const [adminKey, setAdminKey] = useState("");
  const [inputKey, setInputKey] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [category, setCategory] = useState("Autoridad Vocal");
  const [customCategory, setCustomCategory] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");

  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("admin_secret_key");
    if (saved) {
      setAdminKey(saved);
      void fetchPosts(saved);
    } else {
      setLoading(false);
    }
  }, []);

  const wordCount = useMemo(() => {
    return content.trim().split(/\s+/).filter(Boolean).length;
  }, [content]);

  const estimatedMinutes = useMemo(() => {
    return Math.max(1, Math.ceil(wordCount / 200));
  }, [wordCount]);

  async function fetchPosts(key: string) {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/blog", {
        headers: { "x-admin-key": key },
      });

      if (res.status === 401) {
        localStorage.removeItem("admin_secret_key");
        setIsAuthenticated(false);
        setFeedback({ type: "error", text: "Clave incorrecta o expirada." });
        return;
      }

      if (!res.ok) {
        setFeedback({ type: "error", text: "No se pudieron cargar los artículos." });
        return;
      }

      const data = await res.json();
      setPosts(data.posts || []);
      setIsAuthenticated(true);
      setAdminKey(key);
    } catch {
      setFeedback({ type: "error", text: "Error de conexión al cargar artículos." });
    } finally {
      setLoading(false);
    }
  }

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!inputKey.trim()) return;
    localStorage.setItem("admin_secret_key", inputKey.trim());
    void fetchPosts(inputKey.trim());
  }

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setSlugTouched(false);
    setCategory("Autoridad Vocal");
    setCustomCategory("");
    setDescription("");
    setContent("");
  }

  function handleTitleChange(val: string) {
    setTitle(val);
    if (!slugTouched && !editingId) {
      setSlug(slugifyClient(val));
    }
  }

  function insertSnippet(snippet: string) {
    const el = textareaRef.current;
    if (!el) {
      setContent((prev) => (prev ? `${prev}\n${snippet}` : snippet));
      return;
    }

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const before = content.slice(0, start);
    const after = content.slice(end);
    const next = `${before}${snippet}${after}`;
    setContent(next);

    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + snippet.length;
      el.setSelectionRange(cursor, cursor);
    });
  }

  async function compressImageIfNeeded(file: File): Promise<File> {
    if (file.type === "image/gif" || file.size <= 350 * 1024) {
      return file;
    }

    return new Promise((resolve) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);

      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const maxWidth = 1400;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(file);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }
            const baseName = file.name.replace(/\.[^.]+$/, "") || "imagen";
            resolve(new File([blob], `${baseName}.webp`, { type: "image/webp" }));
          },
          "image/webp",
          0.84
        );
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      };

      img.src = objectUrl;
    });
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const rawFile = e.target.files?.[0];
    e.target.value = "";
    if (!rawFile) return;

    setFeedback(null);
    setUploadingImage(true);
    try {
      const processedFile = await compressImageIfNeeded(rawFile);
      const formData = new FormData();
      formData.append("file", processedFile);

      const res = await fetch("/api/admin/blog/images", {
        method: "POST",
        headers: { "x-admin-key": adminKey },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "No se pudo subir la imagen." });
        return;
      }

      const altText = rawFile.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
      insertSnippet(`\n![${altText}](${data.url})\n`);
      setFeedback({ type: "ok", text: "Imagen subida e insertada en el artículo." });
    } catch {
      setFeedback({ type: "error", text: "Error de red al subir la imagen." });
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSave(publishState: boolean) {
    setFeedback(null);
    const effectiveCategory =
      category === "__custom__" ? customCategory.trim() || "Oratoria y Autoridad" : category;

    if (title.trim().length < 3) {
      setFeedback({ type: "error", text: "Escribe un título de al menos 3 caracteres." });
      return;
    }

    if (content.trim().length < 10) {
      setFeedback({ type: "error", text: "Escribe el contenido del artículo." });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        slug: slug.trim() || undefined,
        description: description.trim(),
        category: effectiveCategory,
        content: content.trim(),
        published: publishState,
      };

      const url = editingId ? `/api/admin/blog/${editingId}` : "/api/admin/blog";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "x-admin-key": adminKey,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "No se pudo guardar." });
        return;
      }

      await fetchPosts(adminKey);
      resetForm();
      setFeedback({
        type: "ok",
        text: publishState
          ? `Artículo publicado en /blog/${data.post.slug}`
          : "Borrador guardado correctamente.",
      });
    } catch {
      setFeedback({ type: "error", text: "Error de red al guardar el artículo." });
    } finally {
      setSaving(false);
    }
  }

  function startEditing(post: AdminPost) {
    setEditingId(post.id);
    setTitle(post.title);
    setSlug(post.slug);
    setSlugTouched(true);
    if (DEFAULT_CATEGORIES.includes(post.category)) {
      setCategory(post.category);
      setCustomCategory("");
    } else {
      setCategory("__custom__");
      setCustomCategory(post.category);
    }
    setDescription(post.description);
    setContent(post.content);
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function togglePublish(post: AdminPost) {
    setFeedback(null);
    const res = await fetch(`/api/admin/blog/${post.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-key": adminKey,
      },
      body: JSON.stringify({ published: !post.published }),
    });
    if (res.ok) {
      await fetchPosts(adminKey);
      setFeedback({
        type: "ok",
        text: !post.published ? "Artículo publicado." : "Artículo pasado a borrador.",
      });
    }
  }

  async function handleDelete(post: AdminPost) {
    if (!window.confirm(`¿Eliminar "${post.title}"?`)) return;
    const res = await fetch(`/api/admin/blog/${post.id}`, {
      method: "DELETE",
      headers: { "x-admin-key": adminKey },
    });
    if (res.ok) {
      if (editingId === post.id) resetForm();
      await fetchPosts(adminKey);
      setFeedback({ type: "ok", text: "Artículo eliminado." });
    }
  }

  if (!isAuthenticated && !loading) {
    return (
      <main className="min-h-screen bg-[#050505] flex items-center justify-center p-4 text-white">
        <form
          onSubmit={handleLogin}
          className="bg-[#0A0C10] p-7 sm:p-8 rounded-3xl border border-white/10 w-full max-w-sm space-y-5"
        >
          <div>
            <span className="text-xs font-black uppercase tracking-widest text-amber-400">
              victormartinezpro.com
            </span>
            <h1 className="text-2xl font-black text-white mt-1">Editor del Blog</h1>
            <p className="text-xs text-slate-400 mt-1">
              Ingresa tu clave de administrador para publicar artículos.
            </p>
          </div>
          {feedback?.type === "error" ? (
            <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
              {feedback.text}
            </p>
          ) : null}
          <input
            type="password"
            value={inputKey}
            onChange={(e) => setInputKey(e.target.value)}
            placeholder="Clave de administrador"
            className="w-full bg-black border border-white/15 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-400"
          />
          <button
            type="submit"
            className="w-full bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase tracking-wider py-3.5 rounded-xl transition-colors"
          >
            Entrar al editor
          </button>
        </form>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#050505] flex items-center justify-center text-slate-400 text-sm">
        Cargando editor del blog...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#050505] text-white font-sans pb-20">
      {/* Barra superior */}
      <header className="border-b border-white/10 bg-[#050505]/95 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-black uppercase tracking-widest text-amber-400 block">
              Panel de Publicación
            </span>
            <h1 className="text-lg sm:text-xl font-black text-white">
              Editor del Blog
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/blog"
              target="_blank"
              className="px-4 py-2 rounded-xl border border-white/15 text-xs font-bold uppercase tracking-wider text-slate-200 hover:border-amber-400/50 transition-colors"
            >
              Ver Blog →
            </Link>
            <Link
              href="/admin/stats"
              className="px-4 py-2 rounded-xl bg-white/5 text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-white transition-colors"
            >
              Stats
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-5 pt-8 space-y-10">
        {feedback ? (
          <div
            className={`p-4 rounded-2xl border text-sm font-medium ${
              feedback.type === "ok"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : "bg-red-500/10 border-red-500/30 text-red-300"
            }`}
          >
            {feedback.text}
          </div>
        ) : null}

        {/* Formulario principal */}
        <section className="p-5 sm:p-8 rounded-3xl bg-[#0A0C10] border border-white/10 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-black text-white">
              {editingId ? "Editar artículo" : "Nuevo artículo"}
            </h2>
            {editingId ? (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white"
              >
                + Crear nuevo en su lugar
              </button>
            ) : null}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Título del artículo *
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Ej. Cómo proyectar seguridad en los primeros 5 segundos"
                className="w-full px-4 py-3 rounded-xl bg-black border border-white/15 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-400"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                URL (Slug)
              </span>
              <div className="flex items-center rounded-xl bg-black border border-white/15 px-3 focus-within:border-amber-400">
                <span className="text-xs text-slate-500 shrink-0">/blog/</span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(slugifyClient(e.target.value));
                  }}
                  placeholder="como-proyectar-seguridad"
                  className="w-full py-3 px-1 bg-transparent text-sm text-white placeholder:text-slate-600 focus:outline-none"
                />
              </div>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Categoría
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-black border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
              >
                {DEFAULT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="__custom__">Otra categoría...</option>
              </select>
            </label>

            {category === "__custom__" ? (
              <label className="space-y-1.5 block">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Nombre de la nueva categoría
                </span>
                <input
                  type="text"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Ej. Liderazgo"
                  className="w-full px-4 py-3 rounded-xl bg-black border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </label>
            ) : (
              <label className="space-y-1.5 block">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Resumen breve (opcional, para Google y tarjeta)
                </span>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Si lo dejas vacío se toma automáticamente del inicio del texto."
                  className="w-full px-4 py-3 rounded-xl bg-black border border-white/15 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-400"
                />
              </label>
            )}
          </div>

          {category === "__custom__" ? (
            <label className="space-y-1.5 block">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Resumen breve (opcional)
              </span>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Si lo dejas vacío se toma automáticamente del inicio del texto."
                className="w-full px-4 py-3 rounded-xl bg-black border border-white/15 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-400"
              />
            </label>
          ) : null}

          {/* Barra de formato rápido + Contenido */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Contenido del artículo *
              </span>
              <span className="text-xs text-slate-400">
                {wordCount} palabras · ~{estimatedMinutes} min de lectura
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => insertSnippet("\n## Subtítulo\n")}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200"
              >
                + Subtítulo
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("**texto en negrita**")}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200"
              >
                Negrita
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("\n- Punto 1\n- Punto 2\n")}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200"
              >
                Lista
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("\n> Frase destacada\n")}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200"
              >
                Cita
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("[texto del enlace](/libros)")}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200"
              >
                Enlace
              </button>
              <button
                type="button"
                disabled={uploadingImage}
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30 disabled:opacity-50 text-xs font-bold text-amber-300"
              >
                {uploadingImage ? "Subiendo imagen..." : "+ Subir imagen"}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                onChange={(e) => void handleImageUpload(e)}
                className="hidden"
              />
            </div>

            <textarea
              ref={textareaRef}
              rows={14}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Escribe aquí lo que quieres decirle a tu audiencia..."
              className="w-full p-4 rounded-2xl bg-black border border-white/15 text-sm sm:text-base text-white placeholder:text-slate-600 leading-relaxed focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave(true)}
              className="flex-1 sm:flex-none px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-black font-black text-xs uppercase tracking-wider transition-colors"
            >
              {saving ? "Guardando..." : editingId ? "Guardar y publicar" : "Publicar artículo"}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave(false)}
              className="px-6 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider transition-colors"
            >
              Guardar como borrador
            </button>
          </div>
        </section>

        {/* Lista de artículos guardados en BD */}
        <section className="space-y-4">
          <h2 className="text-lg font-black text-white">
            Artículos creados desde este panel ({posts.length})
          </h2>

          {posts.length === 0 ? (
            <div className="p-6 rounded-2xl bg-[#0A0C10] border border-white/10 text-sm text-slate-400">
              Todavía no creaste artículos desde este panel. Cuando publiques el primero arriba aparecerá aquí.
            </div>
          ) : (
            <div className="space-y-3">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="p-5 rounded-2xl bg-[#0A0C10] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                      <span
                        className={`px-2.5 py-0.5 rounded-full ${
                          post.published
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-slate-700/50 text-slate-300"
                        }`}
                      >
                        {post.published ? "Publicado" : "Borrador"}
                      </span>
                      <span className="text-amber-400">{post.category}</span>
                      <span className="text-slate-500">{post.readingTime}</span>
                    </div>
                    <h3 className="font-bold text-white text-base">{post.title}</h3>
                    <p className="text-xs text-slate-400">/blog/{post.slug}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {post.published ? (
                      <Link
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-200"
                      >
                        Ver
                      </Link>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => startEditing(post)}
                      className="px-3 py-2 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 text-xs font-bold text-amber-300"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => void togglePublish(post)}
                      className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300"
                    >
                      {post.published ? "Ocultar" : "Publicar"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(post)}
                      className="px-3 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-xs font-bold text-red-300"
                    >
                      Eliminar
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
