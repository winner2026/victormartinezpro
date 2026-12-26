"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import CtaButton from "@/components/CtaButton";

interface StickyMobileCtaProps {
  checkoutUrl: string;
  productId: string;
  productName: string;
  price: number;
  category: string;
  subtitle: string;
  ctaLabel?: string;
  scrollThreshold?: number;
  accentColor?: "amber" | "orange";
}

/**
 * Barra CTA fija en la parte inferior tras hacer scroll, optimizada para tráfico móvil.
 */
export default function StickyMobileCta({
  checkoutUrl,
  productId,
  productName,
  price,
  category,
  subtitle,
  ctaLabel = "Comprar",
  scrollThreshold = 240,
  accentColor = "amber",
}: StickyMobileCtaProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > scrollThreshold);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [scrollThreshold]);

  if (!visible) return null;

  const isOrange = accentColor === "orange";
  const borderClass = isOrange ? "border-orange-500/30" : "border-amber-500/30";
  const subtitleClass = isOrange ? "text-orange-400" : "text-amber-400";
  const buttonClass = isOrange
    ? "bg-orange-600 hover:bg-orange-500 text-white"
    : "bg-amber-500 hover:bg-amber-400 text-black";

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-40 bg-[#0A0A0D]/95 backdrop-blur-lg border-t ${borderClass} px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(0,0,0,0.7)]`}
    >
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-bold text-white truncate">
            {productName}
          </p>
          <p className={`text-[11px] sm:text-xs font-semibold ${subtitleClass}`}>
            {subtitle}
          </p>
        </div>
        <CtaButton
          href={checkoutUrl}
          target="_blank"
          rel="noopener noreferrer"
          location="checkout"
          productId={productId}
          productName={productName}
          price={price}
          category={category}
          className={`px-5 py-3 min-h-[46px] rounded-xl font-black text-sm uppercase tracking-wider shrink-0 flex items-center gap-1.5 transition-colors ${buttonClass}`}
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </CtaButton>
      </div>
    </div>
  );
}
