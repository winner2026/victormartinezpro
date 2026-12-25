export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/db/client";
import { normalizeProductSlug } from "@/lib/commerce/entitlements";
import { resolveGA4ProductKey } from "@/lib/analytics/gtag";

const APPROVED_EVENTS = new Set(["PURCHASE_APPROVED", "PURCHASE_COMPLETE"]);
const REVERSAL_EVENTS = new Set([
  "PURCHASE_CANCELED",
  "PURCHASE_REFUNDED",
  "PURCHASE_CHARGEBACK",
  "PURCHASE_PROTEST",
  "PURCHASE_EXPIRED",
]);

const EMAIL_REGEX = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;
const UNTRUSTED_EMAIL_PREFIXES = ["noreply@", "no-reply@", "donotreply@", "unknown@"];

export function normalizeTrustedEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const email = raw.trim().toLowerCase();
  if (email.length < 5 || email.length > 254) return null;
  if (!EMAIL_REGEX.test(email)) return null;
  if (UNTRUSTED_EMAIL_PREFIXES.some((prefix) => email.startsWith(prefix))) {
    return null;
  }
  return email;
}

class DuplicateWebhookError extends Error {
  constructor() {
    super("DUPLICATE_WEBHOOK");
  }
}

class MissingPriorPurchaseError extends Error {
  constructor() {
    super("NO_PRIOR_PURCHASE");
  }
}

function mapCanonicalToGA4ItemId(canonicalId: string, productName: string): string {
  const id = canonicalId.toLowerCase();
  const name = productName.toLowerCase();
  if (id.includes("protocolo") || name.includes("respuestas") || name.includes("protocolo")) {
    return "protocolo-de-respuestas-inteligentes";
  }
  if (id.includes("disparadores") || id.includes("persuasion") || name.includes("persuasi") || name.includes("negociaci")) {
    return "negociacion-persuasion";
  }
  if (id.includes("sin-miedo") || name.includes("sin miedo")) {
    return "sin-miedo-a-hablar";
  }
  return canonicalId || "unknown";
}

async function sendGA4PurchaseServerEvent({
  clientId,
  userId,
  transactionId,
  value,
  currency,
  itemId,
  itemName,
}: {
  clientId: string;
  userId: string;
  transactionId: string;
  value: number;
  currency: string;
  itemId: string;
  itemName: string;
}) {
  const measurementId = process.env.NEXT_PUBLIC_GA_ID;
  const apiSecret = process.env.GA_API_SECRET;
  if (!measurementId || !apiSecret) return;

  try {
    const productKey = resolveGA4ProductKey(itemId, itemName);
    const events: Array<{ name: string; params: Record<string, unknown> }> = [
      {
        name: "purchase",
        params: {
          transaction_id: transactionId,
          value,
          currency,
          product_id: itemId,
          product_name: itemName || itemId,
          items: [
            {
              item_id: itemId,
              item_name: itemName || itemId,
              price: value,
              quantity: 1,
            },
          ],
        },
      },
    ];

    if (productKey) {
      events.push({
        name: `purchase_${productKey}`,
        params: {
          transaction_id: transactionId,
          value,
          currency,
          item_id: itemId,
          item_name: itemName || itemId,
        },
      });
    }

    const url = `https://www.google-analytics.com/mp/collect?measurement_id=${encodeURIComponent(
      measurementId
    )}&api_secret=${encodeURIComponent(apiSecret)}`;
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(3000),
      body: JSON.stringify({
        client_id: clientId,
        user_id: userId,
        events,
      }),
    });
  } catch (err) {
    console.warn("[HOTMART_WEBHOOK] Error enviando purchase a GA4 MP:", err);
  }
}

function mapReversalStatus(eventType: string, isPartial: boolean): string {
  if (isPartial) return "PARTIAL_REFUND";
  if (eventType === "PURCHASE_CHARGEBACK") return "CHARGEBACK";
  if (eventType === "PURCHASE_CANCELED" || eventType === "PURCHASE_EXPIRED") {
    return "CANCELED";
  }
  return "REFUNDED";
}

/**
 * POST /api/webhooks/hotmart
 *
 * - Valida x-hotmart-hottok.
 * - Transacción atómica (prisma.$transaction) que actualiza:
 *   1. WebhookEvent (idempotencia)
 *   2. Purchase (fuente comercial de verdad)
 *   3. ProductEntitlement (derechos de acceso)
 *   4. FunnelEvent (analítica)
 * - Exige compra previa registrada antes de aceptar una reversión.
 * - Maneja reembolsos parciales preservando importe original, importe reembolsado y política de acceso.
 */
export async function POST(req: NextRequest) {
  try {
    const expectedHottok = process.env.HOTMART_HOTTOK;
    const receivedHottok = req.headers.get("x-hotmart-hottok") || "";

    if (!expectedHottok) {
      if (process.env.NODE_ENV === "production") {
        return NextResponse.json(
          { error: "HOTMART_HOTTOK no configurado en producción" },
          { status: 503 }
        );
      }
    } else if (receivedHottok !== expectedHottok) {
      return NextResponse.json(
        { error: "Firma x-hotmart-hottok inválida" },
        { status: 401 }
      );
    }

    const payload = await req.json().catch(() => null);
    if (!payload || typeof payload !== "object") {
      return NextResponse.json({ error: "Payload inválido" }, { status: 400 });
    }

    const eventType = String(payload.event || "");
    const transaction = String(payload.data?.purchase?.transaction || "").trim();
    const rawEventId = String(payload.id || "").trim();

    if (!transaction && !rawEventId) {
      return NextResponse.json(
        { error: "Falta identificador de transacción o evento" },
        { status: 400 }
      );
    }

    const isApproved = APPROVED_EVENTS.has(eventType);
    const isReversal = REVERSAL_EVENTS.has(eventType);

    const idempotencyKey = transaction
      ? isApproved
        ? `hotmart:purchase:${transaction}`
        : isReversal
        ? `hotmart:reversal:${transaction}`
        : `hotmart:${eventType}:${transaction}`
      : `hotmart:event:${rawEventId}`;

    const trustedEmail = normalizeTrustedEmail(payload.data?.buyer?.email);
    const buyerName = String(payload.data?.buyer?.name || "").trim();
    const rawProductId = String(payload.data?.product?.id || "");
    const productName = String(payload.data?.product?.name || "");
    const canonicalProductId =
      normalizeProductSlug(rawProductId, productName) || rawProductId || "unknown";

    const rawPrice = payload.data?.purchase?.price?.value;
    const amount = rawPrice != null && Number.isFinite(Number(rawPrice)) ? Number(rawPrice) : null;
    const rawRefund = payload.data?.purchase?.refunded_value ?? payload.data?.purchase?.price?.value;
    const refundedVal =
      rawRefund != null && Number.isFinite(Number(rawRefund)) ? Number(rawRefund) : null;
    const currency = String(payload.data?.purchase?.price?.currency_value || "USD");

    const txResult = await prisma.$transaction(async (tx) => {
      const existing = await tx.webhookEvent.findUnique({
        where: { eventId: idempotencyKey },
        select: { id: true },
      });

      if (existing) {
        throw new DuplicateWebhookError();
      }

      const txId = transaction || rawEventId;
      let existingPurchase = await tx.purchase.findUnique({
        where: { transactionId: txId },
      });

      if (isReversal) {
        if (!transaction) {
          throw new MissingPriorPurchaseError();
        }
        if (!existingPurchase) {
          const priorWebhook = await tx.webhookEvent.findUnique({
            where: { eventId: `hotmart:purchase:${transaction}` },
            select: { id: true },
          });
          if (!priorWebhook) {
            throw new MissingPriorPurchaseError();
          }
        }
      }

      await tx.webhookEvent.create({
        data: {
          eventId: idempotencyKey,
          provider: "hotmart",
          status: isApproved || isReversal ? "success" : "ignored",
        },
      });

      if (!isApproved && !isReversal) {
        return {
          ignored: true as const,
          userId: null,
          funnelEventName: null,
        };
      }

      let buyerUserId: string | null = existingPurchase?.userId ?? null;
      if (trustedEmail) {
        if (isApproved) {
          const user = await tx.user.upsert({
            where: { email: trustedEmail },
            update: {
              ...(buyerName ? { name: buyerName } : {}),
            },
            create: {
              email: trustedEmail,
              name: buyerName || null,
              plan: "FREE",
            },
            select: { id: true },
          });
          buyerUserId = user.id;
        } else if (!buyerUserId) {
          const existingUser = await tx.user.findUnique({
            where: { email: trustedEmail },
            select: { id: true },
          });
          buyerUserId = existingUser?.id ?? null;
        }
      }

      let isPartialRefundTx = false;

      if (isApproved) {
        if (!existingPurchase) {
          existingPurchase = await tx.purchase.create({
            data: {
              transactionId: txId,
              provider: "hotmart",
              userId: buyerUserId,
              buyerEmail: trustedEmail,
              productId: canonicalProductId,
              productName: productName || null,
              status: "COMPLETED",
              amount,
              refundedAmount: 0,
              currency,
            },
          });
        }

        if (buyerUserId && existingPurchase) {
          await tx.productEntitlement.upsert({
            where: {
              userId_productId: {
                userId: buyerUserId,
                productId: existingPurchase.productId,
              },
            },
            update: {
              status: "ACTIVE",
              sourcePurchaseId: existingPurchase.id,
              revokedAt: null,
            },
            create: {
              userId: buyerUserId,
              productId: existingPurchase.productId,
              status: "ACTIVE",
              sourcePurchaseId: existingPurchase.id,
            },
          });
        }
      } else if (isReversal && existingPurchase) {
        const originalAmount = existingPurchase.amount;
        const isPartialRefund =
          refundedVal != null &&
          originalAmount != null &&
          refundedVal > 0 &&
          refundedVal < originalAmount;
        isPartialRefundTx = isPartialRefund;

        await tx.purchase.update({
          where: { id: existingPurchase.id },
          data: {
            status: mapReversalStatus(eventType, isPartialRefund),
            refundedAmount: refundedVal ?? originalAmount ?? 0,
            refundedAt: new Date(),
          },
        });

        // Solo revocar acceso si es reembolso total y no existe otra compra válida del mismo producto.
        // Si existe otra compra válida, actualizar sourcePurchaseId dentro de la misma transacción.
        if (!isPartialRefund && buyerUserId) {
          const otherValidPurchase = await tx.purchase.findFirst({
            where: {
              userId: buyerUserId,
              productId: existingPurchase.productId,
              id: { not: existingPurchase.id },
              status: { in: ["COMPLETED", "PARTIAL_REFUND"] },
            },
            orderBy: { purchasedAt: "desc" },
            select: { id: true },
          });

          if (otherValidPurchase) {
            await tx.productEntitlement.upsert({
              where: {
                userId_productId: {
                  userId: buyerUserId,
                  productId: existingPurchase.productId,
                },
              },
              update: {
                status: "ACTIVE",
                sourcePurchaseId: otherValidPurchase.id,
                revokedAt: null,
              },
              create: {
                userId: buyerUserId,
                productId: existingPurchase.productId,
                status: "ACTIVE",
                sourcePurchaseId: otherValidPurchase.id,
              },
            });
          } else {
            await tx.productEntitlement.updateMany({
              where: {
                userId: buyerUserId,
                productId: existingPurchase.productId,
              },
              data: {
                status: "REVOKED",
                revokedAt: new Date(),
              },
            });
          }
        }
      }

      const funnelEventName = isApproved
        ? "PURCHASE_COMPLETED"
        : isPartialRefundTx
        ? "PURCHASE_PARTIAL_REFUND"
        : "PURCHASE_REVERSED";

      await tx.funnelEvent.create({
        data: {
          userId: buyerUserId,
          eventName: funnelEventName,
          metadata: {
            provider: "hotmart",
            transaction: txId,
            productId: canonicalProductId,
            productName,
            price: amount,
            refundedAmount: isReversal ? refundedVal : 0,
            currency,
            buyerEmail: trustedEmail,
            hotmartEvent: eventType,
          },
        },
      });

      return {
        ignored: false as const,
        userId: buyerUserId,
        funnelEventName,
      };
    });

    if (txResult.ignored) {
      return NextResponse.json({
        success: true,
        ignored: true,
        event: eventType,
      });
    }

    if (txResult.funnelEventName === "PURCHASE_COMPLETED") {
      await sendGA4PurchaseServerEvent({
        clientId: `hotmart.${txResult.userId}`,
        userId: txResult.userId,
        transactionId: transaction || rawEventId,
        value: amount ?? 0,
        currency,
        itemId: mapCanonicalToGA4ItemId(canonicalProductId, productName),
        itemName: productName || canonicalProductId,
      });
    }

    return NextResponse.json({
      success: true,
      recorded: true,
      eventName: txResult.funnelEventName,
      userId: txResult.userId,
      eventId: idempotencyKey,
    });
  } catch (error: unknown) {
    if (error instanceof DuplicateWebhookError) {
      return NextResponse.json({
        success: true,
        duplicate: true,
      });
    }
    if (error instanceof MissingPriorPurchaseError) {
      return NextResponse.json({
        success: true,
        ignored: true,
        reason: "NO_PRIOR_PURCHASE",
      });
    }
    const prismaCode =
      typeof error === "object" && error !== null && "code" in error
        ? String((error as { code?: unknown }).code)
        : "";
    if (prismaCode === "P2002") {
      return NextResponse.json({
        success: true,
        duplicate: true,
      });
    }

    console.error("[HOTMART_WEBHOOK] Error:", error);
    return NextResponse.json(
      { error: "Error procesando webhook de Hotmart" },
      { status: 500 }
    );
  }
}
