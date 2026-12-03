import { prisma } from "@/infrastructure/db/client";

export const FUNNEL_EVENT_NAMES = [
  "VISITA",
  "ONBOARDING_STARTED",
  "ONBOARDING_COMPLETED",
  "VOICE_ANALYSIS_COMPLETED",
  "DIAGNOSTIC_VIEWED",
  "EXERCISE_STARTED",
  "PRODUCT_VIEWED",
  "CHECKOUT_STARTED",
  "PURCHASE_COMPLETED",
  "PURCHASE_PARTIAL_REFUND",
  "PURCHASE_REVERSED",
  "THIRTY_DAY_PLAN_CREATED",
  "THIRTY_DAY_PLAN_STARTED",
  "TRAINING_DAY_STARTED",
  "TRAINING_DAY_COMPLETED",
  "THIRTY_DAY_PLAN_MIDPOINT",
  "THIRTY_DAY_PLAN_COMPLETED",
  "VOICE_REASSESSMENT_COMPLETED",
] as const;

export type FunnelEventName = (typeof FUNNEL_EVENT_NAMES)[number] | string;

export interface RecordFunnelEventInput {
  userId?: string | null;
  anonymousId?: string | null;
  sessionId?: string | null;
  eventName: FunnelEventName;
  metadata?: Record<string, unknown>;
}

export async function recordFunnelEvent(
  input: RecordFunnelEventInput,
  customPrisma: typeof prisma = prisma
): Promise<{ recorded: boolean; id?: string }> {
  if (!input.eventName || typeof input.eventName !== "string") {
    return { recorded: false };
  }

  try {
    const created = await customPrisma.funnelEvent.create({
      data: {
        userId: input.userId || null,
        anonymousId: input.anonymousId || null,
        sessionId: input.sessionId || null,
        eventName: input.eventName,
        metadata: (input.metadata || {}) as any,
      },
    });
    return { recorded: true, id: created.id };
  } catch (err) {
    console.warn(`[FUNNEL_EVENT] No se pudo persistir ${input.eventName}:`, err);
    return { recorded: false };
  }
}

export interface FunnelMetricsSummary {
  counts: Record<(typeof FUNNEL_EVENT_NAMES)[number], number>;
  netPurchases: number;
  rates: {
    onboardingCompletionRate: string;
    voiceCompletionRate: string;
    checkoutStartRate: string;
    purchaseConversionRate: string;
  };
  topRecommendedProducts: Array<{ productId: string; count: number }>;
  topArchetypesWithCheckout: Array<{ archetype: string; count: number }>;
}

export async function computeFunnelMetrics(
  customPrisma: typeof prisma = prisma
): Promise<FunnelMetricsSummary> {
  const counts = {} as Record<(typeof FUNNEL_EVENT_NAMES)[number], number>;
  for (const name of FUNNEL_EVENT_NAMES) {
    counts[name] = 0;
  }

  const grouped = await customPrisma.funnelEvent.groupBy({
    by: ["eventName"],
    _count: { _all: true },
  });

  for (const row of grouped) {
    if (row.eventName in counts) {
      counts[row.eventName as (typeof FUNNEL_EVENT_NAMES)[number]] = row._count._all;
    }
  }

  const checkoutEvents = await customPrisma.funnelEvent.findMany({
    where: { eventName: { in: ["PRODUCT_VIEWED", "CHECKOUT_STARTED"] } },
    select: { eventName: true, metadata: true },
    orderBy: { createdAt: "desc" },
    take: 500,
  });

  const productMap: Record<string, number> = {};
  const archetypeMap: Record<string, number> = {};

  for (const ev of checkoutEvents) {
    const meta = (ev.metadata || {}) as Record<string, any>;
    const pid = meta.itemId || meta.productId || meta.recommendedProductId;
    if (pid && typeof pid === "string") {
      productMap[pid] = (productMap[pid] || 0) + 1;
    }
    const arch = meta.archetype || meta.observedArchetypeId || meta.declaredArchetypeId;
    if (ev.eventName === "CHECKOUT_STARTED" && arch && typeof arch === "string") {
      archetypeMap[arch] = (archetypeMap[arch] || 0) + 1;
    }
  }

  const pct = (num: number, den: number) =>
    den > 0 ? `${((num / den) * 100).toFixed(1)}%` : "0.0%";

  const netPurchases = Math.max(
    0,
    counts.PURCHASE_COMPLETED - counts.PURCHASE_REVERSED
  );

  return {
    counts,
    netPurchases,
    rates: {
      onboardingCompletionRate: pct(counts.ONBOARDING_COMPLETED, counts.ONBOARDING_STARTED),
      voiceCompletionRate: pct(counts.VOICE_ANALYSIS_COMPLETED, counts.ONBOARDING_COMPLETED),
      checkoutStartRate: pct(counts.CHECKOUT_STARTED, counts.PRODUCT_VIEWED),
      purchaseConversionRate: pct(netPurchases, counts.CHECKOUT_STARTED),
    },
    topRecommendedProducts: Object.entries(productMap)
      .map(([productId, count]) => ({ productId, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
    topArchetypesWithCheckout: Object.entries(archetypeMap)
      .map(([archetype, count]) => ({ archetype, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
  };
}
