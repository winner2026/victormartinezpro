import React from "react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Libros y Manuales Prácticos | Víctor Martínez",
  description:
    "Biblioteca comercial de libros y manuales prácticos sobre respuestas inteligentes, negociación, persuasión y comunicación con autoridad.",
};

const BOOKS = [
  {
    slug: "/protocolo-de-respuestas-inteligentes",
    cover: "/libro-protocolo-respuestas-inteligentes.jpg",
    badge: "Libro Digital · Producto de Entrada",
    title: "Protocolo de Respuestas Inteligentes",
    price: "USD 9,99",
    problem:
      "Quedarte en blanco, hablar con muletillas o perder firmeza cuando te interrumpen o te hacen preguntas incómodas en reuniones.",
    benefits: [
      "Protocolo de 3 segundos para sostener la calma antes de responder.",
      "3 estructuras mentales para contestar con claridad y sin rodeos.",
      "25 casos prácticos para neutralizar críticas y ataques sutiles.",
    ],
    audience:
      "Profesionales, líderes de equipo, consultores y especialistas que necesitan responder con inteligencia bajo presión.",
    ctaLabel: "DESCUBRIR EL LIBRO",
  },
  {
    slug: "/negociacion-y-persuasion",
    cover: "/nego-persuasion-3d.jpg",
    badge: "E-Book Digital · Influencia Comercial",
    title: "Negociación y Persuasión: Influencia y Cierre de Ventas",
    price: "USD 4,99",
    problem:
      "Presentar propuestas sólidas pero no lograr que el cliente o interlocutor tome la decisión ni valore tus condiciones.",
    benefits: [
      "6 disparadores reales de persuasión aplicados a conversaciones comerciales.",
      "Uso estratégico de la autoridad, la prueba social y las preguntas de cierre.",
      "Defensa de honorarios, precios y plazos sin ceder por inseguridad.",
    ],
    audience:
      "Emprendedores, vendedores, consultores y profesionales que negocian acuerdos y defienden propuestas.",
    ctaLabel: "DESCUBRIR EL LIBRO",
  },
];

export default function LibrosPage() {
  return (
    <main className="min-h-screen bg-[#050505] text-white font-sans selection:bg-amber-400 selection:text-black">
      {/* Header unificado */}
      <header className="w-full border-b border-white/10 bg-[#050505]/95 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="text-lg sm:text-xl font-black uppercase tracking-tight text-white">
            VÍCTOR <span className="text-amber-400">MARTÍNEZ</span>
          </Link>

          <nav className="flex flex-wrap items-center gap-5 sm:gap-7 text-xs font-bold uppercase tracking-wider text-slate-300">
            <Link href="/" className="hover:text-white transition-colors">
              Inicio
            </Link>
            <Link href="/sin_miedo_a_hablar" className="hover:text-white transition-colors">
              Hablar con autoridad
            </Link>
            <Link href="/libros" className="text-amber-400">
              Libros
            </Link>
            <Link href="/#sobre-mi" className="hover:text-white transition-colors">
              Sobre mí
            </Link>
            <Link
              href="/#oferta"
              className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black transition-colors"
            >
              ACCEDER A LA FORMACIÓN
            </Link>
          </nav>
        </div>
      </header>

      {/* Cabecera de Biblioteca */}
      <section className="max-w-6xl mx-auto px-6 pt-14 pb-10 space-y-4">
        <span className="text-xs font-black uppercase tracking-widest text-amber-400">
          Biblioteca Comercial · Escalera de Habilidades
        </span>
        <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white">
          LIBROS Y MANUALES{" "}
          <span className="text-amber-400">PRÁCTICOS</span>
        </h1>
        <p className="text-slate-300 text-base sm:text-lg max-w-3xl leading-relaxed">
          Cada libro aborda una habilidad puntual para que puedas pensar, responder, persuadir y defender tus ideas con criterio en tus conversaciones profesionales.
        </p>
      </section>

      {/* Catálogo de Libros */}
      <section className="max-w-6xl mx-auto px-6 pb-20 space-y-8">
        {BOOKS.map((book) => (
          <article
            key={book.slug}
            className="p-6 sm:p-10 rounded-3xl bg-[#0A0C10] border border-amber-400/30 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-4 flex justify-center">
              <div className="w-full max-w-xs aspect-[4/5] rounded-2xl overflow-hidden border border-amber-400/40 bg-black shadow-2xl">
                <img
                  src={book.cover}
                  alt={book.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-8 space-y-5">
              <span className="inline-block px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-400 text-[11px] font-black uppercase tracking-widest">
                {book.badge}
              </span>

              <h2 className="text-2xl sm:text-3xl font-black uppercase text-white">
                {book.title}
              </h2>

              <div className="space-y-3 text-sm text-slate-300">
                <p>
                  <strong className="text-white">Problema que resuelve:</strong>{" "}
                  {book.problem}
                </p>
                <div>
                  <strong className="text-white block mb-1.5">
                    Beneficios concretos:
                  </strong>
                  <ul className="space-y-1">
                    {book.benefits.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-amber-400 text-base mt-0.5">
                          check_circle
                        </span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <p>
                  <strong className="text-white">Dirigido a:</strong>{" "}
                  {book.audience}
                </p>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10">
                <div>
                  <span className="text-[11px] uppercase tracking-widest text-slate-400 block font-bold">
                    Compra individual
                  </span>
                  <span className="text-3xl font-black text-amber-400">
                    {book.price}
                  </span>
                </div>

                <Link
                  href={book.slug}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-base uppercase tracking-wider transition-colors"
                >
                  <span>{book.ctaLabel}</span>
                  <span className="material-symbols-outlined text-base">arrow_forward</span>
                </Link>
              </div>
            </div>
          </article>
        ))}

        {/* Espacio para próximo título */}
        <article className="p-6 sm:p-10 rounded-3xl bg-[#0A0C10] border border-dashed border-white/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="text-[11px] font-black uppercase tracking-widest text-slate-400">
              Próximo título
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white uppercase">
              Nuevos manuales en preparación
            </h2>
            <p className="text-sm text-slate-300">
              Próximamente se sumarán nuevos títulos sobre voz, autoridad, comunicación asertiva, influencia y persuasión dentro de esta misma biblioteca.
            </p>
          </div>
          <Link
            href="/sin_miedo_a_hablar"
            className="w-full md:w-auto text-center px-6 py-4 rounded-xl border border-amber-400/50 text-amber-400 hover:bg-amber-400 hover:text-black font-black text-sm sm:text-base uppercase tracking-wider transition-colors shrink-0"
          >
            Ver Formación Completa (USD 29)
          </Link>
        </article>
      </section>

      <footer className="border-t border-white/10 py-8 px-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Víctor Martínez · Todos los derechos reservados.
      </footer>
    </main>
  );
}
