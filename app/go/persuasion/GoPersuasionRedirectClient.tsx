"use client";

import { useEffect, useMemo } from "react";
import { trackBeginCheckout, trackViewItem } from "@/lib/analytics/gtag";
import { trackFunnelEvent } from "@/lib/events/logEvent";

const BASE_CHECKOUT_URL =
  "https://pay.hotmart.com/T84779417W?sck=HOTMART_PRODUCT_PAGE&off=jtk4ps3u&hotfeature=32&bid=1767644655537";

const PRODUCT_ID = "negociacion-persuasion";
const PRODUCT_NAME =
  "Negociación y Persuasión: Cómo Influenciar y Convencer para Alcanzar el Éxito";
const PRODUCT_PRICE = 4.99;
const PRODUCT_CATEGORY = "Libro Digital";

export default function GoPersuasionRedirectClient() {
  const targetUrl = useMemo(() => {
    if (typeof window === "undefined") return BASE_CHECKOUT_URL;
    try {
      const target = new URL(BASE_CHECKOUT_URL);
      const current = new URLSearchParams(window.location.search);
      current.forEach((value, key) => {
        if (!target.searchParams.has(key)) {
          target.searchParams.set(key, value);
        }
      });
      return target.toString();
    } catch {
      return BASE_CHECKOUT_URL;
    }
  }, []);

  useEffect(() => {
    trackViewItem({
      itemId: PRODUCT_ID,
      itemName: PRODUCT_NAME,
      price: PRODUCT_PRICE,
      category: PRODUCT_CATEGORY,
      currency: "USD",
    });

    trackBeginCheckout({
      itemId: PRODUCT_ID,
      itemName: PRODUCT_NAME,
      price: PRODUCT_PRICE,
      category: PRODUCT_CATEGORY,
      currency: "USD",
      location: "checkout",
    });

    trackFunnelEvent("CHECKOUT_STARTED", {
      itemId: PRODUCT_ID,
      itemName: PRODUCT_NAME,
      price: PRODUCT_PRICE,
      category: PRODUCT_CATEGORY,
      location: "go_persuasion",
    });

    const timer = window.setTimeout(() => {
      window.location.replace(targetUrl);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [targetUrl]);

  return (
    <main className="min-h-screen bg-[#070709] text-white flex items-center justify-center px-6">
      <div className="max-w-md text-center space-y-4">
        <p className="text-sm text-neutral-300">
          Redirigiendo al checkout seguro de Hotmart...
        </p>
        <a
          href={targetUrl}
          className="inline-block px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-sm uppercase tracking-wider transition-colors"
        >
          Continuar al pago
        </a>
      </div>
    </main>
  );
}
