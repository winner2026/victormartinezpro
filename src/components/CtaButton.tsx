"use client";

import React, { useEffect, useState } from "react";
import { trackBeginCheckout } from "@/lib/analytics/gtag";
import { trackFunnelEvent } from "@/lib/events/logEvent";

const TRACKING_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "gclid",
  "fbclid",
  "src",
  "sck",
];

interface CtaButtonProps {
  href: string;
  className?: string;
  children: React.ReactNode;
  /** Label to identify which button was clicked in GA4 reports */
  location: "hero" | "mid_page" | "pricing" | "navbar" | "checkout";
  productId?: string;
  productName?: string;
  price?: number;
  category?: string;
  target?: string;
  rel?: string;
}

export default function CtaButton({
  href,
  className,
  children,
  location,
  productId = "sin-miedo-a-hablar",
  productName = "Sin Miedo a Hablar",
  price = 29.0,
  category = "Curso Online",
  target,
  rel,
}: CtaButtonProps) {
  const [resolvedHref, setResolvedHref] = useState(href);

  useEffect(() => {
    try {
      const currentParams = new URLSearchParams(window.location.search);
      const targetUrl = new URL(href, window.location.origin);
      let changed = false;

      for (const key of TRACKING_PARAMS) {
        const val = currentParams.get(key);
        if (val && !targetUrl.searchParams.has(key)) {
          targetUrl.searchParams.set(key, val);
          changed = true;
        }
      }

      if (changed) {
        setResolvedHref(targetUrl.toString());
      }
    } catch {
      // Keep original href if URL parsing fails
    }
  }, [href]);

  const handleClick = () => {
    trackBeginCheckout({
      itemId: productId,
      itemName: productName,
      price,
      category,
      currency: "USD",
      location,
    });
    trackFunnelEvent("CHECKOUT_STARTED", {
      itemId: productId,
      itemName: productName,
      price,
      category,
      location,
    });
  };

  return (
    <a
      href={resolvedHref}
      className={className}
      onClick={handleClick}
      target={target}
      rel={rel}
    >
      {children}
    </a>
  );
}
