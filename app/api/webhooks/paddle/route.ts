export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/db/client";

const MAX_CLOCK_SKEW_SECONDS = 5 * 60;
const STARTER_PRICE_IDS = new Set(
  (process.env.PADDLE_STARTER_PRICE_IDS || process.env.PADDLE_PRICE_ID_STARTER || "")
    .split(",").map((value) => value.trim()).filter(Boolean)
);

type PaddleObject = Record<string, any>;

function verifyPaddleSignature(rawBody: string, header: string | null, secret: string): boolean {
  if (!header) return false;
  const parts = header.split(";").map((part) => part.trim());
  const timestamp = parts.find((part) => part.startsWith("ts="))?.slice(3);
  const signatures = parts.filter((part) => part.startsWith("h1=")).map((part) => part.slice(3));
  if (!timestamp || signatures.length === 0 || !/^\d+$/.test(timestamp)) return false;
  const timestampNumber = Number(timestamp);
  if (!Number.isSafeInteger(timestampNumber) ||
      Math.abs(Date.now() / 1000 - timestampNumber) > MAX_CLOCK_SKEW_SECONDS) return false;

  const expected = createHmac("sha256", secret)
    .update(`${timestamp}:${rawBody}`, "utf8")
    .digest("hex");

  return signatures.some((signature) => {
    if (!/^[a-f0-9]{64}$/i.test(signature)) return false;
    const actual = Buffer.from(signature, "hex");
    const expectedBuffer = Buffer.from(expected, "hex");
    return actual.length === expectedBuffer.length && timingSafeEqual(actual, expectedBuffer);
  });
}

function validEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

function dateOrNull(value: unknown): Date | null {
  if (typeof value !== "string" || !value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function firstItem(items: unknown): PaddleObject | null {
  return Array.isArray(items) && items.length && items[0] && typeof items[0] === "object"
    ? items[0] as PaddleObject : null;
}

function mapSubscriptionStatus(raw: unknown): string {
  switch (String(raw || "").toLowerCase()) {
    case "active": return "ACTIVE";
    case "trialing": return "TRIALING";
    case "past_due": return "PAST_DUE";
    case "paused": return "PAUSED";
    case "canceled": return "CANCELED";
    default: return "UNKNOWN";
  }
}

/**
 * Locks and upserts a Paddle customer only when no identity conflict exists.
 * If the customer is already bound to a different userId, marks the event ignored.
 */
async function upsertCustomerSafely(
  tx: any,
  params: {
    eventId: string;
    eventType: string;
    customerId: string;
    userId: string | null;
    email: string | null;
    customerName: string | null;
    rawStatus?: string | null;
    occurredAt: Date | null;
  }
): Promise<{ conflict: boolean; linkedUserId: string | null }> {
  const { eventId, eventType, customerId, userId, email, customerName, rawStatus, occurredAt } = params;

  // Serialize concurrent webhooks for the same customerId even before the row exists
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`paddle_customer:${customerId}`}))`;

  const existingCustomer = await tx.$queryRaw<Array<{ user_id: string | null }>>`
    SELECT user_id FROM paddle_customers WHERE id = ${customerId} FOR UPDATE
  `;
  const existingCustomerUserId = existingCustomer[0]?.user_id ?? null;

  if (existingCustomerUserId && userId && existingCustomerUserId !== userId) {
    console.error("[PADDLE_WEBHOOK] Identity conflict: customer linked to different user", {
      eventId,
      eventType,
      customerId,
    });
    await tx.$executeRaw`
      UPDATE paddle_webhook_events
      SET status = 'ignored', error_message = 'IDENTITY_CONFLICT_CUSTOMER_USER_MISMATCH'
      WHERE event_id = ${eventId}
    `;
    return { conflict: true, linkedUserId: null };
  }

  const persisted = await tx.$queryRaw<Array<{ user_id: string | null }>>`
    INSERT INTO paddle_customers (id, user_id, email, name, raw_status, last_event_at, updated_at)
    VALUES (${customerId}, ${userId}, ${email}, ${customerName}, ${rawStatus ?? null}, ${occurredAt}, NOW())
    ON CONFLICT (id) DO UPDATE SET
      user_id = COALESCE(paddle_customers.user_id, EXCLUDED.user_id),
      email = COALESCE(EXCLUDED.email, paddle_customers.email),
      name = COALESCE(EXCLUDED.name, paddle_customers.name),
      raw_status = COALESCE(EXCLUDED.raw_status, paddle_customers.raw_status),
      last_event_at = GREATEST(COALESCE(paddle_customers.last_event_at, '-infinity'::timestamptz), COALESCE(EXCLUDED.last_event_at, '-infinity'::timestamptz)),
      updated_at = NOW()
    RETURNING user_id
  `;

  const persistedUserId = persisted[0]?.user_id ?? null;
  if (persistedUserId && userId && persistedUserId !== userId) {
    console.error("[PADDLE_WEBHOOK] Post-upsert identity conflict detected", {
      eventId,
      eventType,
      customerId,
    });
    await tx.$executeRaw`
      UPDATE paddle_webhook_events
      SET status = 'ignored', error_message = 'IDENTITY_CONFLICT_CUSTOMER_USER_MISMATCH'
      WHERE event_id = ${eventId}
    `;
    return { conflict: true, linkedUserId: null };
  }

  return { conflict: false, linkedUserId: persistedUserId };
}

/**
 * POST /api/webhooks/paddle
 * Verifies the exact raw request body before parsing. Event persistence and state
 * changes are atomic; duplicate deliveries return 2xx, failures return 5xx for retry.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.PADDLE_WEBHOOK_SECRET;
  if (!secret) {
    console.error("[PADDLE_WEBHOOK] PADDLE_WEBHOOK_SECRET is not configured");
    return NextResponse.json({ error: "Webhook is not configured" }, { status: 503 });
  }

  const rawBody = await req.text();
  if (!verifyPaddleSignature(rawBody, req.headers.get("paddle-signature"), secret)) {
    return NextResponse.json({ error: "Invalid Paddle signature" }, { status: 401 });
  }

  let envelope: PaddleObject;
  try {
    envelope = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const eventId = typeof envelope.event_id === "string" ? envelope.event_id : "";
  const eventType = typeof envelope.event_type === "string" ? envelope.event_type : "";
  const data = envelope.data && typeof envelope.data === "object" ? envelope.data as PaddleObject : {};
  const occurredAt = dateOrNull(envelope.occurred_at);
  if (!eventId || !eventType) {
    return NextResponse.json({ error: "Missing event_id or event_type" }, { status: 400 });
  }

  try {
    const outcome = await prisma.$transaction(async (tx) => {
      const inserted = await tx.$queryRaw<Array<{ event_id: string }>>`
        INSERT INTO paddle_webhook_events (event_id, event_type, occurred_at, status)
        VALUES (${eventId}, ${eventType}, ${occurredAt}, 'processed')
        ON CONFLICT (event_id) DO NOTHING
        RETURNING event_id
      `;
      if (inserted.length === 0) return "duplicate" as const;

      const customerId = String(data.customer_id || data.id || "").trim();
      const customUserId = typeof data.custom_data?.userId === "string"
        ? data.custom_data.userId.trim() : "";
      const email = validEmail(data.email || data.customer?.email);
      const customerName = typeof data.name === "string" ? data.name.trim().slice(0, 250) : null;

      // Resolve only an existing account via verified custom_data.userId.
      // Never create an account or fall back to another account solely by email.
      let userId: string | null = null;
      if (customUserId) {
        const user = await tx.user.findUnique({ where: { id: customUserId }, select: { id: true, email: true } });
        if (user && (!email || user.email.trim().toLowerCase() === email)) {
          userId = user.id;
        }
      }

      if (eventType === "customer.created" || eventType === "customer.updated") {
        if (!customerId) throw new Error("PADDLE_CUSTOMER_ID_MISSING");
        const { conflict, linkedUserId: effectiveUserId } = await upsertCustomerSafely(tx, {
          eventId,
          eventType,
          customerId,
          userId,
          email,
          customerName,
          rawStatus: String(data.status || ""),
          occurredAt,
        });
        if (conflict) return "ignored" as const;

        // Customer and subscription events may arrive in either order. Link any
        // previously stored subscriptions once a conflict-free customer event identifies the account.
        if (effectiveUserId) {
          await tx.$executeRaw`
            UPDATE paddle_subscriptions SET user_id = ${effectiveUserId}, updated_at = NOW()
            WHERE customer_id = ${customerId} AND user_id IS NULL
          `;
        }
        return "processed" as const;
      }

      if (
        eventType === "transaction.completed" ||
        eventType === "transaction.payment_failed" ||
        eventType === "transaction.past_due" ||
        eventType === "transaction.canceled"
      ) {
        if (!customerId) throw new Error("PADDLE_CUSTOMER_ID_MISSING");
        const { conflict, linkedUserId } = await upsertCustomerSafely(tx, {
          eventId,
          eventType,
          customerId,
          userId,
          email,
          customerName,
          occurredAt,
        });
        if (conflict) return "ignored" as const;

        const transactionId = String(data.id || "").trim();
        const subscriptionId = String(data.subscription_id || "").trim();
        const item = firstItem(data.items);
        const priceId = item?.price?.id ? String(item.price.id) : null;

        // Transaction events record billing telemetry only; STARTER access is governed
        // strictly by subscription.* lifecycle events (never granted by transaction events alone).
        if (subscriptionId && transactionId && priceId && STARTER_PRICE_IDS.has(priceId)) {
          await tx.$executeRaw`
            UPDATE paddle_subscriptions SET
              last_transaction_id = ${transactionId},
              user_id = COALESCE(user_id, ${linkedUserId}),
              updated_at = NOW()
            WHERE id = ${subscriptionId} AND (user_id IS NULL OR ${linkedUserId} IS NULL OR user_id = ${linkedUserId})
          `;
        }

        if (eventType !== "transaction.completed") {
          console.warn("[PADDLE_WEBHOOK] Non-completed transaction event recorded", {
            eventId,
            eventType,
            customerId,
            subscriptionId: subscriptionId || null,
            transactionId: transactionId || null,
          });
        }

        return "processed" as const;
      }

      if (eventType.startsWith("subscription.")) {
        const subscriptionId = String(data.id || "").trim();
        if (!subscriptionId || !customerId) throw new Error("PADDLE_SUBSCRIPTION_OR_CUSTOMER_ID_MISSING");
        const item = firstItem(data.items);
        const priceId = item?.price?.id ? String(item.price.id) : null;
        const productId = item?.price?.product_id ? String(item.price.product_id) :
          item?.product?.id ? String(item.product.id) : null;
        const rawStatus = mapSubscriptionStatus(data.status);
        const scheduledAction = typeof data.scheduled_change?.action === "string"
          ? data.scheduled_change.action : null;

        const { conflict, linkedUserId } = await upsertCustomerSafely(tx, {
          eventId,
          eventType,
          customerId,
          userId,
          email,
          customerName,
          occurredAt,
        });
        if (conflict) return "ignored" as const;
        const existingRows = await tx.$queryRaw<Array<{ last_event_at: Date | null; price_id: string | null }>>`
          SELECT last_event_at, price_id FROM paddle_subscriptions WHERE id = ${subscriptionId} FOR UPDATE
        `;
        const existingEventAt = existingRows[0]?.last_event_at ?? null;
        const previousPriceId = existingRows[0]?.price_id ?? null;
        if (existingRows.length && occurredAt && existingEventAt && occurredAt < existingEventAt) {
          return "ignored" as const;
        }

        await tx.$executeRaw`
          INSERT INTO paddle_subscriptions (
            id, user_id, customer_id, status, price_id, product_id, scheduled_change_action,
            current_period_start, current_period_end, last_event_at, raw_items, updated_at
          ) VALUES (
            ${subscriptionId}, ${linkedUserId}, ${customerId}, ${rawStatus}, ${priceId}, ${productId},
            ${scheduledAction}, ${dateOrNull(data.current_billing_period?.starts_at)},
            ${dateOrNull(data.current_billing_period?.ends_at)}, ${occurredAt},
            ${JSON.stringify(Array.isArray(data.items) ? data.items : [])}::jsonb, NOW()
          )
          ON CONFLICT (id) DO UPDATE SET
            user_id = COALESCE(paddle_subscriptions.user_id, EXCLUDED.user_id),
            customer_id = EXCLUDED.customer_id,
            status = EXCLUDED.status,
            price_id = EXCLUDED.price_id,
            product_id = EXCLUDED.product_id,
            scheduled_change_action = EXCLUDED.scheduled_change_action,
            current_period_start = EXCLUDED.current_period_start,
            current_period_end = EXCLUDED.current_period_end,
            last_event_at = EXCLUDED.last_event_at,
            raw_items = EXCLUDED.raw_items,
            updated_at = NOW()
        `;

        // A scheduled cancellation remains ACTIVE until Paddle sends status=canceled.
        // past_due retains access while Paddle retries; paused and canceled do not.
        if (linkedUserId) {
          const currentIsStarter = Boolean(priceId && STARTER_PRICE_IDS.has(priceId));
          const previousWasStarter = Boolean(previousPriceId && STARTER_PRICE_IDS.has(previousPriceId));
          if (currentIsStarter && (rawStatus === "ACTIVE" || rawStatus === "TRIALING" || rawStatus === "PAST_DUE")) {
            await tx.user.update({ where: { id: linkedUserId }, data: { plan: "STARTER" } });
          } else if (
            (previousWasStarter && !currentIsStarter) ||
            (currentIsStarter && (rawStatus === "CANCELED" || rawStatus === "PAUSED"))
          ) {
            const otherActive = await tx.$queryRaw<Array<{ id: string }>>`
              SELECT id FROM paddle_subscriptions
              WHERE user_id = ${linkedUserId}
                AND id <> ${subscriptionId}
                AND price_id = ANY(${Array.from(STARTER_PRICE_IDS)}::text[])
                AND status IN ('ACTIVE','TRIALING','PAST_DUE')
              LIMIT 1
            `;
            if (otherActive.length === 0) {
              await tx.user.update({ where: { id: linkedUserId }, data: { plan: "FREE" } });
            }
          }
        }
        return "processed" as const;
      }

      await tx.$executeRaw`
        UPDATE paddle_webhook_events SET status = 'ignored' WHERE event_id = ${eventId}
      `;
      return "ignored" as const;
    }, { maxWait: 10000, timeout: 15000 });

    return NextResponse.json({ received: true, status: outcome });
  } catch (error) {
    console.error("[PADDLE_WEBHOOK] Processing failed:", error);
    // Transaction rollback leaves no event record; Paddle can retry safely.
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
