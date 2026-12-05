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
  "GOOGLE_SIGNIN_CLICKED",
  "GOOGLE_SIGNIN_COMPLETED",
  "GOOGLE_SIGNIN_FAILED",
  "HISTORY_SAVE_OFFER_VIEWED",
  "HISTORY_SAVE_ACCEPTED",
  "COURSE_OFFER_VIEWED",
  "COURSE_OFFER_CLICKED",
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
    postAnalysisRegistrationRate: string;
  };
  topRecommendedProducts: Array<{ productId: string; count: number }>;
  topArchetypesWithCheckout: Array<{ archetype: string; count: number }>;
  activationCohort: {
    uniqueUsers: {
      analysisCompleted: number;
      offerViewed: number;
      googleClicked: number;
      googleCompleted: number;
      historyAccepted: number;
      oauthErrors: number;
      voluntaryDropOffs: number;
    };
    oauthBreakdown: {
      userDenied: number;
      configOrTechnical: number;
      other: number;
    };
    rates: {
      offerExposureRate: string;
      googleClickRate: string;
      oauthSuccessRate: string;
      oauthErrorRate: string;
      voluntaryDropOffRate: string;
      postAnalysisRegistrationRate: string;
    };
  };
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

  const COHORT_EVENTS = [
    "VOICE_ANALYSIS_COMPLETED",
    "HISTORY_SAVE_OFFER_VIEWED",
    "GOOGLE_SIGNIN_CLICKED",
    "GOOGLE_SIGNIN_COMPLETED",
    "GOOGLE_SIGNIN_FAILED",
    "HISTORY_SAVE_ACCEPTED",
  ] as const;

  const cohortRows = await customPrisma.funnelEvent.findMany({
    where: { eventName: { in: [...COHORT_EVENTS] } },
    select: {
      eventName: true,
      userId: true,
      anonymousId: true,
      sessionId: true,
      createdAt: true,
      metadata: true,
    },
  });

  // Mapear anonymousId -> userId cuando un visitante anónimo se autentica después
  const anonToUser = new Map<string, string>();
  for (const row of cohortRows) {
    if (row.anonymousId && row.userId) {
      anonToUser.set(row.anonymousId, row.userId);
    }
  }

  const resolveActorKey = (row: {
    userId: string | null;
    anonymousId: string | null;
    sessionId: string | null;
  }): string | null => {
    if (row.userId) return `user:${row.userId}`;
    if (row.anonymousId) {
      const linkedUser = anonToUser.get(row.anonymousId);
      return linkedUser ? `user:${linkedUser}` : `anon:${row.anonymousId}`;
    }
    if (row.sessionId) return `sess:${row.sessionId}`;
    return null;
  };

  const uniqueByEvent: Record<(typeof COHORT_EVENTS)[number], Set<string>> = {
    VOICE_ANALYSIS_COMPLETED: new Set(),
    HISTORY_SAVE_OFFER_VIEWED: new Set(),
    GOOGLE_SIGNIN_CLICKED: new Set(),
    GOOGLE_SIGNIN_COMPLETED: new Set(),
    GOOGLE_SIGNIN_FAILED: new Set(),
    HISTORY_SAVE_ACCEPTED: new Set(),
  };

  const MATURE_WINDOW_MS = 10 * 60 * 1000; // 10 min para no contar flujos OAuth en curso como abandono
  const nowMs = Date.now();
  const matureGoogleClicked = new Set<string>();
  const oauthDeniedUsers = new Set<string>();
  const oauthTechErrorUsers = new Set<string>();
  const oauthOtherErrorUsers = new Set<string>();

  for (const row of cohortRows) {
    const actorKey = resolveActorKey(row);
    if (!actorKey) continue;
    const key = row.eventName as (typeof COHORT_EVENTS)[number];
    if (uniqueByEvent[key]) {
      uniqueByEvent[key].add(actorKey);
    }

    if (key === "GOOGLE_SIGNIN_CLICKED") {
      const createdMs = row.createdAt ? new Date(row.createdAt).getTime() : 0;
      if (createdMs === 0 || nowMs - createdMs >= MATURE_WINDOW_MS) {
        matureGoogleClicked.add(actorKey);
      }
    }

    if (key === "GOOGLE_SIGNIN_FAILED") {
      const meta = (row.metadata || {}) as Record<string, any>;
      if (meta.oauthCategory === "user_denied") {
        oauthDeniedUsers.add(actorKey);
      } else if (meta.oauthCategory === "config_or_technical") {
        oauthTechErrorUsers.add(actorKey);
      } else {
        oauthOtherErrorUsers.add(actorKey);
      }
    }
  }

  const analysisCompleted = uniqueByEvent.VOICE_ANALYSIS_COMPLETED.size;
  const offerViewed = uniqueByEvent.HISTORY_SAVE_OFFER_VIEWED.size;
  const googleClicked = uniqueByEvent.GOOGLE_SIGNIN_CLICKED.size;
  const googleCompleted = uniqueByEvent.GOOGLE_SIGNIN_COMPLETED.size;
  const historyAccepted = uniqueByEvent.HISTORY_SAVE_ACCEPTED.size;
  const oauthErrors = uniqueByEvent.GOOGLE_SIGNIN_FAILED.size;

  // Diferencia de conjuntos sobre clics maduros (>=10 min): evita contar sesiones en curso
  let voluntaryDropOffs = 0;
  for (const actor of matureGoogleClicked) {
    if (
      !uniqueByEvent.GOOGLE_SIGNIN_COMPLETED.has(actor) &&
      !uniqueByEvent.GOOGLE_SIGNIN_FAILED.has(actor)
    ) {
      voluntaryDropOffs++;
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
      postAnalysisRegistrationRate: pct(historyAccepted, analysisCompleted),
    },
    topRecommendedProducts: Object.entries(productMap)
      .map(([productId, count]) => ({ productId, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
    topArchetypesWithCheckout: Object.entries(archetypeMap)
      .map(([archetype, count]) => ({ archetype, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
    activationCohort: {
      uniqueUsers: {
        analysisCompleted,
        offerViewed,
        googleClicked,
        googleCompleted,
        historyAccepted,
        oauthErrors,
        voluntaryDropOffs,
      },
      oauthBreakdown: {
        userDenied: oauthDeniedUsers.size,
        configOrTechnical: oauthTechErrorUsers.size,
        other: oauthOtherErrorUsers.size,
      },
      rates: {
        offerExposureRate: pct(offerViewed, analysisCompleted),
        googleClickRate: pct(googleClicked, offerViewed),
        oauthSuccessRate: pct(googleCompleted, googleClicked),
        oauthErrorRate: pct(oauthErrors, googleClicked),
        voluntaryDropOffRate: pct(voluntaryDropOffs, googleClicked),
        postAnalysisRegistrationRate: pct(historyAccepted, analysisCompleted),
      },
    },
  };
}
