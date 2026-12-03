import { prisma } from "@/infrastructure/db/client";
import {
  determineArchetypeFromVoice,
  evaluateDeclaredDiagnostic,
  type PrimaryObstacleCode,
} from "@/domain/archetype/ArchetypeEngine";
import {
  buildThirtyDayPlan,
  type HotmartProductSlug,
  type ThirtyDayPlan,
  type VoiceMetricsSnapshot,
} from "@/domain/training/ThirtyDayPlanEngine";
import {
  evaluateTrainingProgress,
  type TrainingProgressEvaluation,
} from "@/application/training/EvaluateTrainingProgress";
import { getUserActiveEntitlements } from "@/lib/commerce/entitlements";

export interface ThirtyDayPlanPayload {
  hasDiagnostic: boolean;
  planId: string | null;
  createdAt: string | null;
  plan: ThirtyDayPlan;
  evaluation: TrainingProgressEvaluation;
}

function mapHotmartMetaToSlug(meta: Record<string, unknown>): HotmartProductSlug | null {
  const name = String(meta.productName || "").toLowerCase();
  const id = String(meta.productId || "").toLowerCase();
  const slug = String(meta.productSlug || "").toLowerCase();

  if (slug === "sin-miedo-a-hablar" || name.includes("sin miedo") || id.includes("sin-miedo")) {
    return "sin-miedo-a-hablar";
  }
  if (
    slug === "protocolo-respuestas-inteligentes" ||
    name.includes("respuestas inteligentes") ||
    name.includes("protocolo")
  ) {
    return "protocolo-respuestas-inteligentes";
  }
  if (
    slug === "potentes-disparadores-ventas" ||
    name.includes("disparadores") ||
    name.includes("ventas") ||
    name.includes("persuasi")
  ) {
    return "potentes-disparadores-ventas";
  }
  return null;
}

export function resolveOwnedProductsFromEvents(
  events: Array<{ eventName: string; metadata: unknown }>
): HotmartProductSlug[] {
  const counts = new Map<HotmartProductSlug, number>();

  for (const ev of events) {
    const meta =
      ev.metadata && typeof ev.metadata === "object"
        ? (ev.metadata as Record<string, unknown>)
        : {};
    const slug = mapHotmartMetaToSlug(meta);
    if (!slug) continue;

    if (ev.eventName === "PURCHASE_COMPLETED") {
      counts.set(slug, (counts.get(slug) || 0) + 1);
    } else if (ev.eventName === "PURCHASE_REVERSED") {
      counts.set(slug, Math.max(0, (counts.get(slug) || 0) - 1));
    }
  }

  return Array.from(counts.entries())
    .filter(([, count]) => count > 0)
    .map(([slug]) => slug);
}

export async function generateThirtyDayPlan(
  userId: string | null,
  customPrisma: typeof prisma = prisma
): Promise<ThirtyDayPlanPayload> {
  if (!userId) {
    const plan = buildThirtyDayPlan({});
    return {
      hasDiagnostic: false,
      planId: null,
      createdAt: null,
      plan,
      evaluation: evaluateTrainingProgress({ plan }),
    };
  }

  const [existingPlanRecord, latestOnboarding, voiceSessions, funnelEvents] =
    await Promise.all([
      customPrisma.coachingRecord
        .findFirst({
          where: {
            AND: [
              { payload: { path: ["userId"], equals: userId } },
              { payload: { path: ["type"], equals: "thirty_day_plan" } },
            ],
          },
          orderBy: { createdAt: "asc" },
        })
        .catch(() => null),
      customPrisma.coachingRecord
        .findFirst({
          where: {
            AND: [
              { payload: { path: ["userId"], equals: userId } },
              { payload: { path: ["answers"], not: undefined as any } },
            ],
          },
          orderBy: { createdAt: "desc" },
        })
        .catch(() => null),
      customPrisma.voiceSession
        .findMany({
          where: { userId },
          orderBy: { createdAt: "asc" },
        })
        .catch(() => []),
      customPrisma.funnelEvent
        .findMany({
          where: {
            userId,
            eventName: {
              in: [
                "TRAINING_DAY_COMPLETED",
                "EXERCISE_STARTED",
                "PURCHASE_COMPLETED",
                "PURCHASE_REVERSED",
              ],
            },
          },
          orderBy: { createdAt: "asc" },
        })
        .catch(() => []),
    ]);

  const savedPlanPayload = (existingPlanRecord?.payload || null) as Record<
    string,
    any
  > | null;

  // Diagnóstico inicial conservado (no se reinicia si el usuario vuelve a analizar su voz)
  let declaredArchetypeId: string | null =
    savedPlanPayload?.declaredArchetypeId ?? null;
  let declaredArchetypeName: string | null =
    savedPlanPayload?.declaredArchetypeName ?? null;
  let initialObservedArchetype: { id: string; name: string; code: string } | null =
    savedPlanPayload?.initialObservedArchetype ?? null;
  let primaryObstacle: PrimaryObstacleCode =
    savedPlanPayload?.primaryObstacle ?? "NINGUNO_CRITICO";
  let developmentNeeds: string[] = Array.isArray(savedPlanPayload?.developmentNeeds)
    ? savedPlanPayload.developmentNeeds
    : [];
  let commercialPriority: string | null =
    savedPlanPayload?.commercialPriority ?? null;
  let professionalContext: string | null =
    savedPlanPayload?.professionalContext ?? null;

  const firstSession = voiceSessions[0] || null;
  const latestSession =
    voiceSessions.length > 0 ? voiceSessions[voiceSessions.length - 1] : null;

  if (!existingPlanRecord) {
    const onboardingAnswers =
      ((latestOnboarding?.payload as Record<string, any> | null)?.answers as Record<
        string,
        string
      >) || {};
    const declared =
      Object.keys(onboardingAnswers).length > 0
        ? evaluateDeclaredDiagnostic(onboardingAnswers)
        : null;

    if (declared) {
      declaredArchetypeId = declared.declaredProfile.archetype?.id ?? null;
      declaredArchetypeName = declared.declaredProfile.archetype?.name ?? null;
      primaryObstacle = declared.primaryObstacle.code;
      developmentNeeds = declared.developmentNeeds || [];
      commercialPriority = declared.commercialPriority?.priority || null;
      professionalContext = onboardingAnswers.profession || onboardingAnswers.situation || null;
    }

    if (firstSession) {
      const observed = determineArchetypeFromVoice({
        wordsPerMinute: Number(firstSession.wordsPerMinute || 130),
        avgPauseDuration: Number(firstSession.avgPauseDuration || 0.8),
        pitchVariation:
          firstSession.pitchVariation != null
            ? Number(firstSession.pitchVariation)
            : null,
        energyStability:
          firstSession.energyStability != null
            ? Number(firstSession.energyStability)
            : null,
        fillerCount: Number(firstSession.fillerCount || 0),
      });
      initialObservedArchetype = {
        id: observed.archetype.id,
        name: observed.archetype.name,
        code: observed.archetype.code,
      };
    }
  }

  let planId = existingPlanRecord?.id ?? null;
  let planCreatedAt = existingPlanRecord?.createdAt
    ? new Date(existingPlanRecord.createdAt).toISOString()
    : null;

  const hasDiagnostic = Boolean(
    existingPlanRecord || declaredArchetypeId || initialObservedArchetype || firstSession
  );

  // Persistir el plan inicial la primera vez que el usuario tiene diagnóstico o entra al plan
  if (!existingPlanRecord && userId) {
    try {
      const createdRecord = await customPrisma.coachingRecord.create({
        data: {
          id: `thirty_day_plan_${userId}`,
          visitorId: userId,
          payload: {
            type: "thirty_day_plan",
            userId,
            declaredArchetypeId,
            declaredArchetypeName,
            initialObservedArchetype,
            primaryObstacle,
            developmentNeeds,
            commercialPriority,
            professionalContext,
            initialBaseline: firstSession
              ? {
                  wordsPerMinute: firstSession.wordsPerMinute,
                  avgPauseDuration: firstSession.avgPauseDuration,
                  pitchVariation: firstSession.pitchVariation,
                  energyStability: firstSession.energyStability,
                  fillerCount: firstSession.fillerCount,
                  authorityScore: firstSession.authorityScore,
                  createdAt: new Date(firstSession.createdAt).toISOString(),
                }
              : null,
          } as any,
        },
      });
      planId = createdRecord.id;
      planCreatedAt = new Date(createdRecord.createdAt).toISOString();

      await customPrisma.funnelEvent
        .create({
          data: {
            userId,
            eventName: "THIRTY_DAY_PLAN_CREATED",
            metadata: {
              planId,
              archetypeId: initialObservedArchetype?.id || declaredArchetypeId,
              obstacleCode: primaryObstacle,
            },
          },
        })
        .catch(() => null);
    } catch {
      // No romper flujo si falla persistencia secundaria
    }
  }

  const completedDaysMap = new Map<number, string | null>();
  const completedExerciseIds = new Set<string>();

  for (const ev of funnelEvents) {
    const meta =
      ev.metadata && typeof ev.metadata === "object"
        ? (ev.metadata as Record<string, unknown>)
        : {};
    if (ev.eventName === "TRAINING_DAY_COMPLETED") {
      const dayNum = Number(meta.day);
      if (Number.isInteger(dayNum) && dayNum >= 1 && dayNum <= 30) {
        if (!completedDaysMap.has(dayNum)) {
          completedDaysMap.set(
            dayNum,
            ev.createdAt ? new Date(ev.createdAt).toISOString() : null
          );
        }
      }
      if (typeof meta.exerciseId === "string" && meta.exerciseId) {
        completedExerciseIds.add(meta.exerciseId);
      }
    } else if (ev.eventName === "EXERCISE_STARTED") {
      if (typeof meta.exerciseId === "string" && meta.exerciseId) {
        completedExerciseIds.add(meta.exerciseId);
      }
    }
  }

  const ownedProducts = await getUserActiveEntitlements(userId, customPrisma);

  const previousMetrics: VoiceMetricsSnapshot[] = voiceSessions.map((s) => ({
    wordsPerMinute: s.wordsPerMinute,
    avgPauseDuration: s.avgPauseDuration,
    pitchVariation: s.pitchVariation,
    energyStability: s.energyStability,
    fillerCount: s.fillerCount,
    authorityScore: s.authorityScore,
    createdAt: s.createdAt ? new Date(s.createdAt).toISOString() : null,
  }));

  const initialBaseline: VoiceMetricsSnapshot | null =
    savedPlanPayload?.initialBaseline || previousMetrics[0] || null;
  const latestMetrics: VoiceMetricsSnapshot | null =
    previousMetrics.length > 0 ? previousMetrics[previousMetrics.length - 1] : null;

  const plan = buildThirtyDayPlan({
    declaredProfile: {
      archetypeId: declaredArchetypeId,
      archetypeName: declaredArchetypeName,
    },
    observedArchetype: initialObservedArchetype,
    primaryObstacle,
    developmentNeeds,
    commercialPriority,
    professionalContext,
    completedExerciseIds: Array.from(completedExerciseIds),
    previousMetrics,
    ownedProducts,
    completedDays: Array.from(completedDaysMap.entries()).map(
      ([day, completedAt]) => ({ day, completedAt })
    ),
  });

  const evaluation = evaluateTrainingProgress({
    plan,
    initialBaseline,
    latestMetrics,
  });

  return {
    hasDiagnostic,
    planId,
    createdAt: planCreatedAt,
    plan,
    evaluation,
  };
}
