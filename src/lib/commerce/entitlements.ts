import { prisma } from "@/infrastructure/db/client";
import type { HotmartProductSlug } from "@/domain/training/ThirtyDayPlanEngine";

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
