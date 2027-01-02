import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import BrandHeader from "@/components/BrandHeader";

export const metadata: Metadata = {
  title: "Libros y Manuales Prácticos | Víctor Martínez",
  description:
    "Biblioteca comercial de libros y manuales prácticos sobre respuestas inteligentes, negociación, persuasión y comunicación con autoridad.",
  alternates: {
    canonical: "https://victormartinezpro.com/",
  },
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
      <BrandHeader activePath="/libros" />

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

        {/* Curso en Video: Sin Miedo a Hablar */}
        <article className="p-6 sm:p-10 rounded-3xl bg-[#0A0C10] border border-orange-500/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-block px-3 py-1 rounded-full bg-orange-500/15 border border-orange-500/30 text-orange-400 text-[11px] font-black uppercase tracking-widest">
              Curso en Video · Formación Completa
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white uppercase">
              Sin Miedo a Hablar
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Recupera tu voz y hazla sonar con claridad: identifica el origen de tu miedo, usa tu respiración como ancla y proyecta una voz firme en 30 lecciones en video.
            </p>
          </div>
          <Link
            href="/sin-miedo-a-hablar"
            className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-black text-base uppercase tracking-wider transition-colors shrink-0"
          >
            <span>VER EL CURSO</span>
            <span className="material-symbols-outlined text-base">arrow_forward</span>
          </Link>
        </article>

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
              Próximamente se sumarán nuevos títulos sobre comunicación asertiva, influencia y persuasión dentro de esta misma biblioteca.
            </p>
          </div>
          <Link
            href="/protocolo-de-respuestas-inteligentes"
            className="w-full md:w-auto text-center px-6 py-4 rounded-xl border border-amber-400/50 text-amber-400 hover:bg-amber-400 hover:text-black font-black text-sm sm:text-base uppercase tracking-wider transition-colors shrink-0"
          >
            Ver Libro Destacado
          </Link>
        </article>
      </section>

      <footer className="border-t border-white/10 py-8 px-6 text-center text-xs text-slate-500 space-y-2">
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/blog" className="hover:text-white transition-colors">Blog</Link>
          <Link href="/contacto" className="hover:text-white transition-colors">Contacto</Link>
          <Link href="/terminos" className="hover:text-white transition-colors">Términos</Link>
          <Link href="/privacidad" className="hover:text-white transition-colors">Privacidad</Link>
        </div>
        <p>© {new Date().getFullYear()} Víctor Martínez · Todos los derechos reservados.</p>
      </footer>
    </main>
  );
}
