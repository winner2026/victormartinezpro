export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/db/client";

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

/**
 * POST /api/webhooks/hotmart
 *
 * - Valida x-hotmart-hottok.
 * - Ejecuta en una transacción atómica (prisma.$transaction) el registro del
 *   WebhookEvent y el FunnelEvent para evitar inconsistencias ante fallos o reintentos.
 * - Deduplica por transacción (hotmart:purchase:<tx> / hotmart:reversal:<tx>).
 * - Exige compra previa registrada antes de aceptar una reversión (PURCHASE_REVERSED).
 * - Valida estrictamente el correo del comprador antes de vincular/crear User.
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
    const productId = String(payload.data?.product?.id || "");
    const productName = String(payload.data?.product?.name || "");
    const price = payload.data?.purchase?.price?.value ?? null;
    const currency = payload.data?.purchase?.price?.currency_value || "USD";

    const txResult = await prisma.$transaction(async (tx) => {
      const existing = await tx.webhookEvent.findUnique({
        where: { eventId: idempotencyKey },
        select: { id: true },
      });

      if (existing) {
        throw new DuplicateWebhookError();
      }

      if (isReversal) {
        if (!transaction) {
          throw new MissingPriorPurchaseError();
        }
        const priorPurchase = await tx.webhookEvent.findUnique({
          where: { eventId: `hotmart:purchase:${transaction}` },
          select: { id: true },
        });
        if (!priorPurchase) {
          throw new MissingPriorPurchaseError();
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

      let buyerUserId: string | null = null;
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
              plan: "STARTER",
            },
            select: { id: true },
          });
          buyerUserId = user.id;
        } else {
          // En reversiones nunca creamos un usuario nuevo; solo vinculamos si existe
          const existingUser = await tx.user.findUnique({
            where: { email: trustedEmail },
            select: { id: true },
          });
          buyerUserId = existingUser?.id ?? null;
        }
      }

      const funnelEventName = isApproved ? "PURCHASE_COMPLETED" : "PURCHASE_REVERSED";

      await tx.funnelEvent.create({
        data: {
          userId: buyerUserId,
          eventName: funnelEventName,
          metadata: {
            provider: "hotmart",
            transaction: transaction || rawEventId,
            productId,
            productName,
            price,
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
