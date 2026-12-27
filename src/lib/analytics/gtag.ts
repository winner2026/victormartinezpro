/**
 * Módulo de Integración Oficial con Google Analytics 4 (GA4) y Google Ads
 *
 * Sin fallback silencioso a producción:
 * - Producción: configurar NEXT_PUBLIC_GA_ID (ej. G-K54S39NNTD) y NEXT_PUBLIC_GOOGLE_ADS_ID
 * - Staging: configurar propiedad GA4 separada
 * - Desarrollo local: desactivado por defecto si NEXT_PUBLIC_GA_ID no está definido
 */

export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID || "";
export const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "";
export const GOOGLE_ADS_PURCHASE_LABEL =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL || "";

export function isGA4Enabled(): boolean {
  return Boolean(GA_MEASUREMENT_ID);
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export type GA4ProductKey =
  | "protocolo_respuestas"
  | "negociacion_persuasion"
  | "sin_miedo_hablar";

export function resolveGA4ProductKey(
  itemId?: string | null,
  itemName?: string | null
): GA4ProductKey | null {
  const raw = `${itemId || ""} ${itemName || ""}`.toLowerCase();
  if (
    raw.includes("protocolo") ||
    raw.includes("respuestas") ||
    raw.includes("108091621")
  ) {
    return "protocolo_respuestas";
  }
  if (
    raw.includes("negociacion") ||
    raw.includes("persuasion") ||
    raw.includes("disparadores") ||
    raw.includes("84779417")
  ) {
    return "negociacion_persuasion";
  }
  if (
    raw.includes("sin-miedo") ||
    raw.includes("sin miedo") ||
    raw.includes("99862019")
  ) {
    return "sin_miedo_hablar";
  }
  return null;
}

export interface EcomItem {
  item_id: string;
  item_name: string;
  price: number;
  item_category?: string;
  item_variant?: string;
  quantity?: number;
}

function emitGtag(...args: unknown[]) {
  if (typeof window === "undefined" || !GA_MEASUREMENT_ID) return;
  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1") return;
  if (typeof window.gtag !== "function") {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // gtag.js requires Arguments objects in dataLayer, not plain arrays
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
  }
  window.gtag(...args);
}

/**
 * Envía cualquier evento personalizado a GA4
 */
export function trackGA4Event(
  eventName: string,
  params: Record<string, unknown> = {}
) {
  emitGtag("event", eventName, params);
}

/**
 * Asigna el ID canónico no-PII del usuario en GA4 para unificar sesiones
 */
export function setGA4UserId(userId: string | null) {
  if (!userId || !GA_MEASUREMENT_ID) return;
  emitGtag("config", GA_MEASUREMENT_ID, {
    user_id: userId,
    send_page_view: false,
  });
}

/**
 * Configura propiedades de usuario persistentes en GA4 (sin PII)
 */
export function setGA4UserProperties(properties: Record<string, unknown>) {
  emitGtag("set", "user_properties", properties);
}

/**
 * Registra una vista de página explícita en navegación SPA (App Router)
 */
export function trackPageView(sanitizedPath: string, sanitizedLocation?: string) {
  if (typeof window === "undefined" || !GA_MEASUREMENT_ID) return;
  emitGtag("event", "page_view", {
    page_path: sanitizedPath,
    page_location: sanitizedLocation || `${window.location.origin}${sanitizedPath}`,
    page_title: document.title,
  });
}

/**
 * Dispara evento oficial GA4 view_item cuando un visitante mira la oferta de un producto
 */
export function trackViewItem({
  itemId,
  itemName,
  price,
  category = "Libros Digitales",
  currency = "USD",
}: {
  itemId: string;
  itemName: string;
  price: number;
  category?: string;
  currency?: string;
}) {
  emitGtag("event", "view_item", {
    currency,
    value: price,
    product_id: itemId,
    product_name: itemName,
    items: [
      {
        item_id: itemId,
        item_name: itemName,
        price,
        item_category: category,
        quantity: 1,
      },
    ],
  });

  const productKey = resolveGA4ProductKey(itemId, itemName);
  if (productKey) {
    emitGtag("event", `view_${productKey}`, {
      currency,
      value: price,
      item_id: itemId,
      item_name: itemName,
      item_category: category,
    });
  }
}

/**
 * Dispara evento oficial GA4 begin_checkout al hacer clic en "Comprar Ahora"
 */
export function trackBeginCheckout({
  itemId,
  itemName,
  price,
  category = "Libros Digitales",
  currency = "USD",
  location = "hero",
}: {
  itemId: string;
  itemName: string;
  price: number;
  category?: string;
  currency?: string;
  location?: string;
}) {
  emitGtag("event", "begin_checkout", {
    currency,
    value: price,
    product_id: itemId,
    product_name: itemName,
    items: [
      {
        item_id: itemId,
        item_name: itemName,
        price,
        item_category: category,
        quantity: 1,
      },
    ],
    event_label: location,
  });

  emitGtag("event", "comprar_ahora_click", {
    event_category: "conversion",
    event_label: location,
    item_id: itemId,
    item_name: itemName,
    price,
  });

  const productKey = resolveGA4ProductKey(itemId, itemName);
  if (productKey) {
    emitGtag("event", `checkout_${productKey}`, {
      currency,
      value: price,
      item_id: itemId,
      item_name: itemName,
      item_category: category,
      event_label: location,
    });
  }
}

/**
 * Dispara evento oficial GA4 purchase en la página de agradecimiento
 */
export function trackPurchase({
  transactionId,
  value,
  currency = "USD",
  items,
}: {
  transactionId: string;
  value: number;
  currency?: string;
  items: EcomItem[];
}) {
  const primaryItem = items[0];
  emitGtag("event", "purchase", {
    transaction_id: transactionId,
    value,
    currency,
    product_id: primaryItem?.item_id,
    product_name: primaryItem?.item_name,
    items: items.map((it) => ({
      ...it,
      quantity: it.quantity || 1,
    })),
  });

  for (const it of items) {
    const productKey = resolveGA4ProductKey(it.item_id, it.item_name);
    if (productKey) {
      emitGtag("event", `purchase_${productKey}`, {
        transaction_id: transactionId,
        value: it.price ?? value,
        currency,
        item_id: it.item_id,
        item_name: it.item_name,
      });
    }
  }

  if (GOOGLE_ADS_ID && GOOGLE_ADS_PURCHASE_LABEL) {
    emitGtag("event", "conversion", {
      send_to: `${GOOGLE_ADS_ID}/${GOOGLE_ADS_PURCHASE_LABEL}`,
      value,
      currency,
      transaction_id: transactionId,
    });
  }
}

/**
 * Dispara evento oficial GA4 generate_lead cuando un visitante se registra para un recurso gratuito
 */
export function trackGenerateLead({
  leadType,
  location = "regalos_page",
}: {
  leadType: string;
  location?: string;
}) {
  emitGtag("event", "generate_lead", {
    currency: "USD",
    value: 0,
    lead_type: leadType,
    event_label: location,
  });
}

/**
 * Dispara evento de finalización del diagnóstico vocal con asignación de propiedad de usuario
 */
export function trackDiagnosticCompleted({
  archetypeName,
  archetypeId,
  score,
}: {
  archetypeName: string;
  archetypeId: string;
  score: number;
}) {
  emitGtag("event", "diagnostic_completed", {
    archetype_name: archetypeName,
    archetype_id: archetypeId,
    score,
  });

  setGA4UserProperties({
    vocal_archetype: archetypeId,
    vocal_score: score,
  });
}
