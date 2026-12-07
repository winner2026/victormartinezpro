"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

interface BrandHeaderProps {
  activePath?: "/" | "/libros" | "/blog" | "/contacto" | "/sin_miedo_a_hablar";
  isHome?: boolean;
}

export default function BrandHeader({ activePath, isHome = false }: BrandHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Inicio", active: activePath === "/" },
    {
      href: isHome ? "#sistema" : "/sin_miedo_a_hablar",
      label: "Hablar con autoridad",
      active: activePath === "/sin_miedo_a_hablar",
    },
    { href: "/libros", label: "Libros", active: activePath === "/libros" },
    { href: "/blog", label: "Blog", active: activePath === "/blog" },
    { href: isHome ? "#sobre-mi" : "/#sobre-mi", label: "Sobre mí", active: false },
    { href: "/contacto", label: "Contacto", active: activePath === "/contacto" },
  ];

  const ctaHref = isHome ? "#oferta" : "/#oferta";

  return (
    <header className="w-full border-b border-white/10 bg-[#050505]/95 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="text-lg sm:text-xl font-black uppercase tracking-tight text-white shrink-0"
        >
          VÍCTOR <span className="text-amber-400">MARTÍNEZ</span>
        </Link>

        {/* Navegación Desktop */}
        <nav className="hidden lg:flex items-center gap-6 text-xs font-bold uppercase tracking-wider text-slate-300">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={
                item.active
                  ? "text-amber-400 transition-colors"
                  : "hover:text-white transition-colors"
              }
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={ctaHref}
            className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase tracking-wider transition-colors shrink-0"
          >
            ACCEDER A LA FORMACIÓN
          </Link>
        </nav>

        {/* Botón menú móvil */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={mobileOpen}
          className="lg:hidden p-2 rounded-xl border border-white/15 bg-white/5 text-white hover:border-amber-400/50 transition-colors"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Menú desplegable móvil */}
      {mobileOpen ? (
        <nav className="lg:hidden border-t border-white/10 bg-[#050505] px-5 py-4 flex flex-col gap-1">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`py-3 px-3 rounded-xl text-sm font-bold uppercase tracking-wider transition-colors ${
                item.active
                  ? "text-amber-400 bg-amber-400/10"
                  : "text-slate-200 hover:bg-white/5 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={ctaHref}
            onClick={() => setMobileOpen(false)}
            className="mt-2 py-3.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase tracking-wider text-center transition-colors"
          >
            ACCEDER A LA FORMACIÓN
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
