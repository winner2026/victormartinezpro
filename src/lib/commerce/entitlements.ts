import { prisma } from "@/infrastructure/db/client";
import type { HotmartProductSlug } from "@/domain/training/ThirtyDayPlanEngine";

export const STARTER_SUBSCRIPTION_PRODUCT_ID = "voz-efectiva-starter" as const;
export const STARTER_SUBSCRIPTION_PROVIDER = "paddle" as const;

export type StarterSubscriptionEntitlementState = "ACTIVE" | "EXPIRED_OR_REVOKED" | "NONE";

const VALID_PRODUCT_SLUGS = new Set<HotmartProductSlug>([
  "sin-miedo-a-hablar",
  "protocolo-respuestas-inteligentes",
  "potentes-disparadores-ventas",
]);

export function normalizeProductSlug(
  productId?: string | null,
  productName?: string | null
): HotmartProductSlug | null {
  const id = String(productId || "").trim().toLowerCase();
  const name = String(productName || "").trim().toLowerCase();

  if (
    id === "sin-miedo-a-hablar" ||
    id.includes("sin-miedo") ||
    name.includes("sin miedo")
  ) {
    return "sin-miedo-a-hablar";
  }
  if (
    id === "protocolo-respuestas-inteligentes" ||
    name.includes("respuestas inteligentes") ||
    name.includes("protocolo")
  ) {
    return "protocolo-respuestas-inteligentes";
  }
  if (
    id === "potentes-disparadores-ventas" ||
    name.includes("disparadores") ||
    name.includes("ventas") ||
    name.includes("persuasi")
  ) {
    return "potentes-disparadores-ventas";
  }
  return null;
}

/**
 * Fuente de verdad de derechos de acceso (ProductEntitlement),
 * independiente de los eventos analíticos de FunnelEvent.
 */
export async function getUserActiveEntitlements(
  userId: string,
  customPrisma: typeof prisma = prisma
): Promise<HotmartProductSlug[]> {
  if (!userId) return [];
  try {
    const rows = await customPrisma.productEntitlement.findMany({
      where: {
        userId,
        status: "ACTIVE",
      },
      select: { productId: true },
    });

    return rows
      .map((r) => r.productId as HotmartProductSlug)
      .filter((slug) => VALID_PRODUCT_SLUGS.has(slug));
  } catch {
    return [];
  }
}

/**
 * Evalúa exclusivamente el derecho de suscripción VOZ EFECTIVA STARTER (Paddle).
 * Nunca concede STARTER por compras individuales de cursos (ej. sin-miedo-a-hablar en Hotmart).
 * No oculta errores SQL cuando throwOnError=true (ej. dentro de transacciones FOR UPDATE).
 */
export async function resolveStarterSubscriptionStatus(
  userId: string,
  dbOrTx: typeof prisma = prisma,
  options?: { now?: Date; throwOnError?: boolean }
): Promise<StarterSubscriptionEntitlementState> {
  if (!userId) return "NONE";
  const now = options?.now ?? new Date();

  try {
    const rows = await dbOrTx.$queryRaw<
      Array<{
        provider: string;
        product_id: string;
        status: string;
        current_period_end: Date | null;
      }>
    >`
      SELECT 'paddle'::text AS provider, 'voz-efectiva-starter'::text AS product_id,
             status, current_period_end
      FROM paddle_subscriptions
      WHERE user_id = ${userId}
        AND price_id = ANY(${(process.env.PADDLE_STARTER_PRICE_IDS || process.env.PADDLE_PRICE_ID_STARTER || "").split(",").map((value) => value.trim()).filter(Boolean)}::text[])
      ORDER BY
        CASE
          WHEN status IN ('ACTIVE','TRIALING','PAST_DUE')
            AND (current_period_end IS NULL OR current_period_end > ${now})
          THEN 0 ELSE 1
        END,
        current_period_end DESC NULLS LAST
      LIMIT 1
    `;

    const sub = rows?.[0];
    if (!sub) return "NONE";

    const activeStatuses = new Set(["ACTIVE", "TRIALING", "PAST_DUE"]);
    const isStatusActive = activeStatuses.has(sub.status);
    const isWithinPeriod =
      !sub.current_period_end || new Date(sub.current_period_end).getTime() > now.getTime();

    return isStatusActive && isWithinPeriod ? "ACTIVE" : "EXPIRED_OR_REVOKED";
  } catch (err: any) {
    // Dentro de una transacción (throwOnError=true), NUNCA ocultar errores SQL:
    // cualquier fallo ya abortó la transacción en PostgreSQL (25P02 si se continúa).
    if (options?.throwOnError) {
      console.error("[ENTITLEMENTS_TX_ERROR]", {
        code: err?.code,
        message: err?.message,
      });
      throw err;
    }

    const msg = String(err?.message || "");
    if (msg.includes("paddle_subscriptions") && msg.includes("does not exist")) {
      return "NONE";
    }
    return "NONE";
  }
}

/**
 * Vincula compras previas por email a una cuenta recién creada o autenticada
 * sin duplicar transacciones y otorgando los ProductEntitlement correspondientes.
 */
export async function linkPendingPurchasesToUser(
  userId: string,
  email: string,
  customPrisma: typeof prisma = prisma
): Promise<number> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!userId || !normalizedEmail) return 0;

  return customPrisma.$transaction(async (tx) => {
    const account = await tx.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });
    if (!account || account.email.trim().toLowerCase() !== normalizedEmail) {
      return 0;
    }

    const pendingPurchases = await tx.purchase.findMany({
      where: {
        buyerEmail: normalizedEmail,
        userId: null,
      },
    });

    let linkedCount = 0;
    for (const p of pendingPurchases) {
      await tx.purchase.update({
        where: { id: p.id },
        data: { userId },
      });

      if (p.status === "COMPLETED" || p.status === "PARTIAL_REFUND") {
        await tx.productEntitlement.upsert({
          where: {
            userId_productId: {
              userId,
              productId: p.productId,
            },
          },
          update: {
            status: "ACTIVE",
            sourcePurchaseId: p.id,
            revokedAt: null,
          },
          create: {
            userId,
            productId: p.productId,
            status: "ACTIVE",
            sourcePurchaseId: p.id,
          },
        });
      }
      linkedCount += 1;
    }

    return linkedCount;
  });
}
