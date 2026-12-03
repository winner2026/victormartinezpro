import type {
  ThirtyDayPlan,
  VoiceMetricsSnapshot,
} from "@/domain/training/ThirtyDayPlanEngine";

export interface MetricComparisonResult {
  hasComparison: boolean;
  baseline: VoiceMetricsSnapshot | null;
  latest: VoiceMetricsSnapshot | null;
  wpmDelta: number | null;
  fillerDelta: number | null;
  pauseDelta: number | null;
  authorityDelta: number | null;
  summary: string;
}

export interface TrainingProgressEvaluation {
  completedCount: number;
  totalDays: number;
  percentage: number;
  currentDay: number;
  currentStage: string;
  streakDays: number;
  pendingDays: number[];
  adherenceStatus: "ON_TRACK" | "NEEDS_MOMENTUM" | "COMPLETED";
  isMidpointReady: boolean;
  isFinalEvaluationReady: boolean;
  metricComparison: MetricComparisonResult;
}

function computeStreak(completedDays: number[]): number {
  if (completedDays.length === 0) return 0;
  const sorted = [...new Set(completedDays)].sort((a, b) => a - b);
  let streak = 1;
  for (let i = sorted.length - 1; i > 0; i--) {
    if (sorted[i] - sorted[i - 1] === 1) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

export function evaluateTrainingProgress(params: {
  plan: ThirtyDayPlan;
  initialBaseline?: VoiceMetricsSnapshot | null;
  latestMetrics?: VoiceMetricsSnapshot | null;
}): TrainingProgressEvaluation {
  const { plan, initialBaseline = null, latestMetrics = null } = params;
  const completedCount = plan.completedDays.length;
  const totalDays = 30;
  const percentage = Math.round((completedCount / totalDays) * 100);
  const currentMission =
    plan.missions.find((m) => m.day === plan.currentDay) || plan.missions[0];

  const completedSet = new Set(plan.completedDays);
  const pendingDays: number[] = [];
  for (let d = 1; d <= 30; d++) {
    if (!completedSet.has(d)) pendingDays.push(d);
  }

  const streakDays = computeStreak(plan.completedDays);
  const adherenceStatus: TrainingProgressEvaluation["adherenceStatus"] =
    completedCount >= 30
      ? "COMPLETED"
      : completedCount === 0 || streakDays >= 2
      ? "ON_TRACK"
      : "NEEDS_MOMENTUM";

  const hasComparison =
    Boolean(initialBaseline && latestMetrics) &&
    initialBaseline?.createdAt !== latestMetrics?.createdAt;

  const wpmDelta =
    hasComparison &&
    initialBaseline?.wordsPerMinute != null &&
    latestMetrics?.wordsPerMinute != null
      ? Math.round(latestMetrics.wordsPerMinute - initialBaseline.wordsPerMinute)
      : null;

  const fillerDelta =
    hasComparison &&
    initialBaseline?.fillerCount != null &&
    latestMetrics?.fillerCount != null
      ? Math.round(latestMetrics.fillerCount - initialBaseline.fillerCount)
      : null;

  const pauseDelta =
    hasComparison &&
    initialBaseline?.avgPauseDuration != null &&
    latestMetrics?.avgPauseDuration != null
      ? Number(
          (latestMetrics.avgPauseDuration - initialBaseline.avgPauseDuration).toFixed(2)
        )
      : null;

  const authorityDelta =
    hasComparison &&
    initialBaseline?.authorityScore != null &&
    latestMetrics?.authorityScore != null
      ? Math.round(latestMetrics.authorityScore - initialBaseline.authorityScore)
      : null;

  let summary = "Completa una nueva grabación al día 15 o día 30 para comparar tu evolución.";
  if (hasComparison) {
    const parts: string[] = [];
    if (fillerDelta !== null) {
      parts.push(
        fillerDelta <= 0
          ? `muletillas ${fillerDelta}`
          : `muletillas +${fillerDelta}`
      );
    }
    if (wpmDelta !== null) {
      parts.push(`ritmo ${wpmDelta >= 0 ? `+${wpmDelta}` : wpmDelta} ppm`);
    }
    if (pauseDelta !== null) {
      parts.push(`pausas ${pauseDelta >= 0 ? `+${pauseDelta}` : pauseDelta} s`);
    }
    summary =
      parts.length > 0
        ? `Evolución frente a tu diagnóstico inicial: ${parts.join(", ")}.`
        : "Medición posterior registrada frente a tu diagnóstico inicial.";
  }

  return {
    completedCount,
    totalDays,
    percentage,
    currentDay: plan.currentDay,
    currentStage: currentMission?.stage || "Fundamentos",
    streakDays,
    pendingDays,
    adherenceStatus,
    isMidpointReady: completedCount >= 15,
    isFinalEvaluationReady: completedCount >= 30,
    metricComparison: {
      hasComparison,
      baseline: initialBaseline,
      latest: latestMetrics,
      wpmDelta,
      fillerDelta,
      pauseDelta,
      authorityDelta,
      summary,
    },
  };
}
