"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

const CONSENT_STORAGE_KEY = "vmp_cookie_consent_v1";

/**
 * Aviso compacto de consentimiento de cookies conforme a Ley 18.331 (Uruguay) y RGPD.
 */
export default function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_STORAGE_KEY);
      if (!saved) {
        setVisible(true);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  const handleChoice = (choice: "all" | "essential") => {
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, choice);
      if (typeof window !== "undefined" && typeof window.gtag === "function") {
        window.gtag("consent", "update", {
          analytics_storage: choice === "all" ? "granted" : "denied",
          ad_storage: choice === "all" ? "granted" : "denied",
          ad_user_data: choice === "all" ? "granted" : "denied",
          ad_personalization: choice === "all" ? "granted" : "denied",
        });
      }
    } catch {
      // Ignore errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Preferencias de cookies"
      className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-5 sm:bottom-5 z-50 max-w-md bg-[#0D0F14]/95 backdrop-blur-md border border-white/15 rounded-2xl p-4 shadow-2xl text-xs text-slate-300"
    >
      <p className="leading-relaxed mb-3">
        Usamos cookies esenciales y de medición para mejorar tu experiencia. Consulta nuestro{" "}
        <Link href="/privacidad" className="text-amber-400 underline hover:text-amber-300">
          Aviso de Privacidad
        </Link>
        .
      </p>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => handleChoice("essential")}
          className="px-3 py-1.5 rounded-lg border border-white/15 text-slate-300 hover:text-white hover:border-white/30 transition-colors"
        >
          Solo esenciales
        </button>
        <button
          type="button"
          onClick={() => handleChoice("all")}
          className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold transition-colors"
        >
          Aceptar
        </button>
      </div>
    </div>
  );
}
