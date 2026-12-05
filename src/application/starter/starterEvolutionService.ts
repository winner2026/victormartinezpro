import { prisma } from "@/infrastructure/db/client";
import { resolveEffectiveUserPlan, checkUsage } from "@/lib/usage/checkUsage";
import { PLAN_CONFIGS, PlanType } from "@/types/Plan";

export type StarterGoalKey = "RITMO" | "PAUSAS" | "CONSISTENCIA";

export const STARTER_GOALS: Record<
  StarterGoalKey,
  {
    key: StarterGoalKey;
    label: string;
    description: string;
    practiceTip: string;
  }
> = {
  RITMO: {
    key: "RITMO",
    label: "Ritmo",
    description: "Mejorar la regularidad del ritmo al hablar.",
    practiceTip:
      "Practica leer o exponer una idea en bloques de 5 a 8 segundos manteniendo una cadencia pareja sin acelerar al cierre.",
  },
  PAUSAS: {
    key: "PAUSAS",
    label: "Pausas",
    description: "Usar pausas breves y controladas entre ideas.",
    practiceTip:
      "Haz una pausa consciente de 0.5 a 1.0 segundo al terminar cada frase clave antes de iniciar la siguiente.",
  },
  CONSISTENCIA: {
    key: "CONSISTENCIA",
    label: "Consistencia energética",
    description: "Sostener la proyección vocal de principio a fin.",
    practiceTip:
      "Respira con apoyo abdominal antes de hablar y mantén el volumen estable hasta la última sílaba.",
  },
};

export interface StarterEvaluationSnapshot {
  id: string;
  createdAt: string;
  authorityScore: number;
  authorityLevel: string;
  pauseCount: number;
  avgPauseDuration: number;
  energyStability: number | null;
  pitchVariation: number | null;
}

export interface StarterMetricDelta {
  metric: string;
  label: string;
  unit: string;
  firstValue: number | null;
  latestValue: number | null;
  delta: number | null;
}

export interface StarterDashboardData {
  plan: PlanType;
  calendarPeriodLabel: string;
  monthlyUsage: {
    used: number;
    limit: number;
    resetsAt: string | null;
  };
  totalEvaluations: number;
  monthlyEvaluationsCount: number;
  selectedGoal: StarterGoalKey;
  goalInfo: (typeof STARTER_GOALS)[StarterGoalKey];
  nextStep: {
    practiceInstruction: string;
    suggestedNextEvaluationAt: string | null;
    daysBetweenRecommended: string;
    comparableConditionsNote: string;
  };
  monthlySummary: {
    hasEnoughDataToCompare: boolean;
    message: string;
    firstEvaluation: StarterEvaluationSnapshot | null;
    latestEvaluation: StarterEvaluationSnapshot | null;
    deltas: StarterMetricDelta[];
  };
}

let goalTableEnsured = false;

async function ensureStarterGoalTable(db: typeof prisma): Promise<void> {
  if (goalTableEnsured) return;
  await db.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS starter_goals (
      user_id TEXT PRIMARY KEY,
      goal_key TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  goalTableEnsured = true;
}

export function isValidStarterGoal(value: unknown): value is StarterGoalKey {
  return value === "RITMO" || value === "PAUSAS" || value === "CONSISTENCIA";
}

export async function getStarterGoal(
  userId: string,
  customPrisma: typeof prisma = prisma
): Promise<StarterGoalKey> {
  await ensureStarterGoalTable(customPrisma);
  const rows = await customPrisma.$queryRaw<Array<{ goal_key: string }>>`
    SELECT goal_key FROM starter_goals WHERE user_id = ${userId} LIMIT 1
  `;
  const raw = rows?.[0]?.goal_key;
  return isValidStarterGoal(raw) ? raw : "RITMO";
}

export async function setStarterGoal(
  userId: string,
  goalKey: StarterGoalKey,
  customPrisma: typeof prisma = prisma,
  planResolver: (uid: string) => Promise<PlanType> = resolveEffectiveUserPlan
): Promise<{ allowed: boolean; goalKey?: StarterGoalKey; reason?: string }> {
  const effectivePlan = await planResolver(userId);
  if (!PLAN_CONFIGS[effectivePlan].hasHistory) {
    return { allowed: false, reason: "STARTER_REQUIRED" };
  }

  await ensureStarterGoalTable(customPrisma);
  await customPrisma.$executeRaw`
    INSERT INTO starter_goals (user_id, goal_key, updated_at)
    VALUES (${userId}, ${goalKey}, NOW())
    ON CONFLICT (user_id)
    DO UPDATE SET goal_key = EXCLUDED.goal_key, updated_at = NOW()
  `;

  return { allowed: true, goalKey };
}

function toSnapshot(row: any): StarterEvaluationSnapshot {
  return {
    id: String(row.id),
    createdAt: new Date(row.createdAt).toISOString(),
    authorityScore: Number(row.authorityScore ?? 0),
    authorityLevel: String(row.authorityLevel ?? "MEDIUM"),
    pauseCount: Number(row.pauseCount ?? 0),
    avgPauseDuration: Number(row.avgPauseDuration ?? 0),
    energyStability: row.energyStability != null ? Number(row.energyStability) : null,
    pitchVariation: row.pitchVariation != null ? Number(row.pitchVariation) : null,
  };
}

function buildDeltas(
  first: StarterEvaluationSnapshot,
  latest: StarterEvaluationSnapshot
): StarterMetricDelta[] {
  const diff = (a: number | null, b: number | null, decimals = 2) => {
    if (a === null || b === null || !Number.isFinite(a) || !Number.isFinite(b)) return null;
    return Number((b - a).toFixed(decimals));
  };

  return [
    {
      metric: "pauseCount",
      label: "Pausas detectadas",
      unit: "",
      firstValue: first.pauseCount,
      latestValue: latest.pauseCount,
      delta: diff(first.pauseCount, latest.pauseCount, 0),
    },
    {
      metric: "avgPauseDuration",
      label: "Duración promedio de pausa",
      unit: "s",
      firstValue: first.avgPauseDuration,
      latestValue: latest.avgPauseDuration,
      delta: diff(first.avgPauseDuration, latest.avgPauseDuration, 2),
    },
    {
      metric: "energyStability",
      label: "Consistencia energética",
      unit: "",
      firstValue: first.energyStability,
      latestValue: latest.energyStability,
      delta: diff(first.energyStability, latest.energyStability, 2),
    },
    {
      metric: "pitchVariation",
      label: "Rango tonal (F0)",
      unit: "Hz",
      firstValue: first.pitchVariation,
      latestValue: latest.pitchVariation,
      delta: diff(first.pitchVariation, latest.pitchVariation, 1),
    },
  ];
}

export async function getStarterDashboardData(
  userId: string,
  deps?: {
    customPrisma?: typeof prisma;
    planResolver?: (uid: string) => Promise<PlanType>;
    usageChecker?: typeof checkUsage;
    now?: Date;
  }
): Promise<
  | { allowed: true; data: StarterDashboardData }
  | { allowed: false; reason: "STARTER_REQUIRED"; currentPlan: PlanType }
> {
  const db = deps?.customPrisma ?? prisma;
  const planResolver = deps?.planResolver ?? resolveEffectiveUserPlan;
  const usageChecker = deps?.usageChecker ?? checkUsage;
  const now = deps?.now ?? new Date();

  const effectivePlan = await planResolver(userId);
  if (!PLAN_CONFIGS[effectivePlan].hasHistory) {
    return { allowed: false, reason: "STARTER_REQUIRED", currentPlan: effectivePlan };
  }

  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0));
  const calendarPeriodLabel = `${now.toLocaleString("es-ES", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })} (mes calendario UTC)`;

  const [usageRes, selectedGoal, allSessions] = await Promise.all([
    usageChecker(userId),
    getStarterGoal(userId, db),
    db.voiceSession.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        createdAt: true,
        authorityScore: true,
        authorityLevel: true,
        pauseCount: true,
        avgPauseDuration: true,
        energyStability: true,
        pitchVariation: true,
      },
    }),
  ]);

  const monthlySessions = allSessions.filter(
    (s) => new Date(s.createdAt).getTime() >= monthStart.getTime()
  );

  const periodSource = monthlySessions.length > 0 ? monthlySessions : allSessions;
  const firstEvaluation = periodSource.length > 0 ? toSnapshot(periodSource[0]) : null;
  const latestEvaluation =
    periodSource.length > 0 ? toSnapshot(periodSource[periodSource.length - 1]) : null;

  const hasEnoughDataToCompare = periodSource.length >= 2 && !!firstEvaluation && !!latestEvaluation;
  const deltas = hasEnoughDataToCompare
    ? buildDeltas(firstEvaluation!, latestEvaluation!)
    : [];

  let message =
    "Aún no tienes evaluaciones en este período. Realiza tu primera grabación para establecer tu punto de partida.";
  if (periodSource.length === 1) {
    message =
      "Todavía no hay datos suficientes para comparar: solo existe una evaluación registrada. Practica según tu objetivo y vuelve a evaluarte en 3–5 días.";
  } else if (hasEnoughDataToCompare) {
    message =
      "Comparación directa de mediciones acústicas entre tu primera y tu última evaluación del período. Observa las diferencias en condiciones similares de micrófono y entorno.";
  }

  const goalInfo = STARTER_GOALS[selectedGoal];
  const latestAny = allSessions.length > 0 ? allSessions[allSessions.length - 1] : null;
  const suggestedNextEvaluationAt = latestAny
    ? new Date(new Date(latestAny.createdAt).getTime() + 4 * 24 * 60 * 60 * 1000).toISOString()
    : null;

  return {
    allowed: true,
    data: {
      plan: effectivePlan,
      calendarPeriodLabel,
      monthlyUsage: {
        used: usageRes.currentUsage,
        limit: PLAN_CONFIGS[effectivePlan].maxAnalysesPerMonth,
        resetsAt: usageRes.resetsAt ?? null,
      },
      totalEvaluations: allSessions.length,
      monthlyEvaluationsCount: monthlySessions.length,
      selectedGoal,
      goalInfo,
      nextStep: {
        practiceInstruction: goalInfo.practiceTip,
        suggestedNextEvaluationAt,
        daysBetweenRecommended: "3–5 días",
        comparableConditionsNote:
          "Para que las mediciones sean comparables, graba en un entorno silencioso, a la misma distancia del micrófono y con un tema similar.",
      },
      monthlySummary: {
        hasEnoughDataToCompare,
        message,
        firstEvaluation,
        latestEvaluation,
        deltas,
      },
    },
  };
}
