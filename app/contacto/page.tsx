import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import BrandHeader from "@/components/BrandHeader";

export const metadata: Metadata = {
  title: "Contacto | Víctor Martínez",
  description:
    "Canales oficiales de contacto para consultas sobre libros, formación, prensa o soporte en victormartinezpro.com.",
  alternates: {
    canonical: "https://victormartinezpro.com/contacto",
  },
};

export default function ContactoPage() {
  return (
    <main className="min-h-screen bg-[#050505] text-white font-sans selection:bg-amber-400 selection:text-black flex flex-col">
      <BrandHeader activePath="/contacto" />

      <section className="max-w-4xl mx-auto w-full px-6 pt-14 pb-20 flex-1 space-y-10">
        <div className="space-y-4">
          <span className="text-xs font-black uppercase tracking-widest text-amber-400">
            Atención Directa · victormartinezpro.com
          </span>
          <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white">
            CONTACTO <span className="text-amber-400">OFICIAL</span>
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
            Si tienes consultas sobre los artículos del blog, libros digitales, formación corporativa o soporte con tu acceso, escríbenos por nuestro canal oficial.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-[#0A0C10] border border-amber-400/30 space-y-4">
            <span className="text-xs font-black uppercase tracking-wider text-amber-400">
              Correo electrónico
            </span>
            <h2 className="text-xl font-black text-white">Consultas y Soporte</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Respondemos mensajes de lectores, alumnos y consultas comerciales en un plazo habitual de 24 a 48 horas hábiles.
            </p>
            <a
              href="mailto:contacto@victormartinezpro.com"
              className="inline-flex items-center justify-center w-full sm:w-auto px-5 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase tracking-wider transition-colors"
            >
              contacto@victormartinezpro.com
            </a>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-[#0A0C10] border border-white/10 space-y-4">
            <span className="text-xs font-black uppercase tracking-wider text-slate-400">
              Recursos rápidos
            </span>
            <h2 className="text-xl font-black text-white">Explora el sitio</h2>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link href="/blog" className="text-amber-400 hover:text-amber-300 underline underline-offset-4">
                  Leer artículos del Blog
                </Link>
              </li>
              <li>
                <Link href="/libros" className="text-amber-400 hover:text-amber-300 underline underline-offset-4">
                  Catálogo de Libros y Manuales
                </Link>
              </li>
              <li>
                <Link href="/sin_miedo_a_hablar" className="text-amber-400 hover:text-amber-300 underline underline-offset-4">
                  Programa Hablar con Autoridad
                </Link>
              </li>
              <li>
                <Link href="/reembolsos" className="text-slate-300 hover:text-white underline underline-offset-4">
                  Política de Reembolsos
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-8 px-6 text-center text-xs text-slate-500 space-y-2">
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/blog" className="hover:text-white transition-colors">Blog</Link>
          <Link href="/libros" className="hover:text-white transition-colors">Libros</Link>
          <Link href="/contacto" className="hover:text-white transition-colors">Contacto</Link>
          <Link href="/terminos" className="hover:text-white transition-colors">Términos de Servicio</Link>
          <Link href="/privacidad" className="hover:text-white transition-colors">Aviso de Privacidad</Link>
          <Link href="/reembolsos" className="hover:text-white transition-colors">Política de Reembolsos</Link>
        </div>
        <p>© {new Date().getFullYear()} Víctor Martínez · Todos los derechos reservados.</p>
      </footer>
    </main>
  );
}
