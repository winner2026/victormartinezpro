"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { isGA4Enabled, setGA4UserId, trackPageView } from "@/lib/analytics/gtag";

const SENSITIVE_QUERY_KEYS = new Set([
  "email",
  "buyer_email",
  "token",
  "magictoken",
  "code",
  "password",
  "key",
  "secret",
]);

function sanitizeQueryString(rawParams: URLSearchParams | null): string {
  if (!rawParams) return "";
  const clean = new URLSearchParams();
  rawParams.forEach((value, key) => {
    if (!SENSITIVE_QUERY_KEYS.has(key.toLowerCase())) {
      clean.append(key, value);
    }
  });
  return clean.toString();
}

export default function GA4PageViewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedUrl = useRef<string | null>(null);
  const userIdSynced = useRef(false);

  useEffect(() => {
    if (!isGA4Enabled()) return;
    const query = sanitizeQueryString(searchParams);
    const cleanPath = query ? `${pathname}?${query}` : pathname || "/";
    if (lastTrackedUrl.current === cleanPath) return;
    lastTrackedUrl.current = cleanPath;

    // Sincronizar user_id canónico antes de emitir la primera vista cuando aún no se ha consultado
    if (!userIdSynced.current) {
      userIdSynced.current = true;
      fetch("/api/users/me", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          const uid = data?.user?.id || data?.userId || null;
          if (typeof uid === "string" && uid.length > 0) {
            setGA4UserId(uid);
          }
        })
        .catch(() => {})
        .finally(() => {
          trackPageView(cleanPath);
        });
      return;
    }

    trackPageView(cleanPath);
  }, [pathname, searchParams]);

  return null;
}
