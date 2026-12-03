export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/db/client";
import { recordFunnelEvent } from "@/lib/events/funnelTracker";

const APPROVED_EVENTS = new Set(["PURCHASE_APPROVED", "PURCHASE_COMPLETE"]);
const REVERSAL_EVENTS = new Set([
  "PURCHASE_CANCELED",
  "PURCHASE_REFUNDED",
  "PURCHASE_CHARGEBACK",
  "PURCHASE_PROTEST",
  "PURCHASE_EXPIRED",
]);

/**
 * POST /api/webhooks/hotmart
 *
 * - Valida x-hotmart-hottok.
 * - Deduplica por transacción para evitar doble conteo (ej. PURCHASE_APPROVED + PURCHASE_COMPLETE).
 * - Crea User automáticamente si el comprador aún no tenía cuenta registrada.
 * - Registra PURCHASE_REVERSED ante cancelaciones, reembolsos o contracargos.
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

    // Clave idempotente por transacción y categoría (compra vs reversión)
    const idempotencyKey = transaction
      ? isApproved
        ? `hotmart:purchase:${transaction}`
        : isReversal
        ? `hotmart:reversal:${transaction}`
        : `hotmart:${eventType}:${transaction}`
      : `hotmart:event:${rawEventId}`;

    const existing = await prisma.webhookEvent
      .findUnique({ where: { eventId: idempotencyKey } })
      .catch(() => null);

    if (existing) {
      return NextResponse.json({
        success: true,
        duplicate: true,
        eventId: idempotencyKey,
      });
    }

    await prisma.webhookEvent
      .create({
        data: {
          eventId: idempotencyKey,
          provider: "hotmart",
          status: isApproved || isReversal ? "success" : "ignored",
        },
      })
      .catch((err) => console.warn("[HOTMART_WEBHOOK] Error guardando WebhookEvent:", err));

    if (!isApproved && !isReversal) {
      return NextResponse.json({
        success: true,
        ignored: true,
        event: eventType,
      });
    }

    const buyerEmail = String(payload.data?.buyer?.email || "")
      .trim()
      .toLowerCase();
    const buyerName = String(payload.data?.buyer?.name || "").trim();
    const productId = String(payload.data?.product?.id || "");
    const productName = String(payload.data?.product?.name || "");
    const price = payload.data?.purchase?.price?.value ?? null;
    const currency = payload.data?.purchase?.price?.currency_value || "USD";

    // Vincular o crear usuario si el comprador aún no tenía cuenta registrada
    let buyerUserId: string | null = null;
    if (buyerEmail) {
      try {
        const user = await prisma.user.upsert({
          where: { email: buyerEmail },
          update: {
            ...(buyerName ? { name: buyerName } : {}),
          },
          create: {
            email: buyerEmail,
            name: buyerName || null,
            plan: isApproved ? "STARTER" : "FREE",
          },
          select: { id: true },
        });
        buyerUserId = user.id;
      } catch (userErr) {
        console.warn("[HOTMART_WEBHOOK] No se pudo vincular/crear User:", userErr);
      }
    }

    const funnelEventName = isApproved ? "PURCHASE_COMPLETED" : "PURCHASE_REVERSED";

    await recordFunnelEvent({
      userId: buyerUserId,
      eventName: funnelEventName,
      metadata: {
        provider: "hotmart",
        transaction: transaction || rawEventId,
        productId,
        productName,
        price,
        currency,
        buyerEmail: buyerEmail || null,
        hotmartEvent: eventType,
      },
    });

    return NextResponse.json({
      success: true,
      recorded: true,
      eventName: funnelEventName,
      userId: buyerUserId,
      eventId: idempotencyKey,
    });
  } catch (error) {
    console.error("[HOTMART_WEBHOOK] Error:", error);
    return NextResponse.json(
      { error: "Error procesando webhook de Hotmart" },
      { status: 500 }
    );
  }
}
