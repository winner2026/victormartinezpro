import { VOICE_EXERCISES, type VoiceExercise } from "@/domain/training/VoiceExercises";
import {
  VOICE_ARCHETYPES,
  type PrimaryObstacleCode,
} from "@/domain/archetype/ArchetypeEngine";
import { buildPersonalizedTrainingPlan } from "@/domain/training/PersonalizedTrainingEngine";

export type HotmartProductSlug =
  | "sin-miedo-a-hablar"
  | "protocolo-respuestas-inteligentes"
  | "potentes-disparadores-ventas";

export interface HotmartProductRecommendation {
  slug: HotmartProductSlug;
  title: string;
  type: "CURSO" | "LIBRO";
  priceLabel: string;
  priceUsd: number;
  route: string;
  reason: string;
}

export type ThirtyDayStageName =
  | "Fundamentos"
  | "Desarrollo"
  | "Aplicación profesional"
  | "Consolidación y evaluación";

export interface ThirtyDayMission {
  day: number;
  stage: ThirtyDayStageName;
  stageNumber: 1 | 2 | 3 | 4;
  objective: string;
  exercise: VoiceExercise;
  durationMinutes: number;
  instructions: string[];
  professionalSituation: string;
  completionCriteria: string;
  personalizationReason: string;
  status: "completed" | "current" | "pending";
  completedAt: string | null;
}

export interface ThirtyDayStageSummary {
  stageNumber: 1 | 2 | 3 | 4;
  stage: ThirtyDayStageName;
  dayRange: string;
  focus: string;
  completedCount: number;
  totalDays: number;
}

export interface VoiceMetricsSnapshot {
  wordsPerMinute?: number | null;
  avgPauseDuration?: number | null;
  pitchVariation?: number | null;
  energyStability?: number | null;
  fillerCount?: number | null;
  authorityScore?: number | null;
  createdAt?: string | null;
}

export interface BuildThirtyDayPlanInput {
  declaredProfile?: {
    archetypeId?: string | null;
    archetypeName?: string | null;
  } | null;
  observedArchetype?: {
    id?: string | null;
    name?: string | null;
    code?: string | null;
  } | null;
  primaryObstacle?: PrimaryObstacleCode | null;
  developmentNeeds?: string[];
  commercialPriority?: string | null;
  professionalContext?: string | null;
  completedExerciseIds?: string[];
  previousMetrics?: VoiceMetricsSnapshot[];
  ownedProducts?: HotmartProductSlug[];
  completedDays?: Array<{ day: number; completedAt?: string | null }>;
}

export interface ThirtyDayPlan {
  declaredArchetypeId: string | null;
  observedArchetypeId: string;
  observedArchetypeName: string;
  observedArchetypeCode: string;
  obstacleCode: PrimaryObstacleCode;
  obstacleLabel: string;
  developmentNeeds: string[];
  commercialPriority: string | null;
  currentDay: number;
  completedDays: number[];
  stages: ThirtyDayStageSummary[];
  missions: ThirtyDayMission[];
  recommendedProducts: HotmartProductRecommendation[];
  ownedProducts: HotmartProductSlug[];
}

const OBSTACLE_LABELS: Record<PrimaryObstacleCode, string> = {
  RITMO_ACELERADO: "Ritmo acelerado bajo presión",
  TENSION_FISIOLOGICA: "Tensión fisiológica y control del aire",
  BLOQUEO_MENTAL: "Bloqueo al responder sin preparación",
  MULETILLAS_Y_RODEOS: "Muletillas y rodeos estructurales",
  MONOTONIA_O_BAJO_PESO: "Falta de proyección o matices",
  NINGUNO_CRITICO: "Refinamiento y consistencia vocal",
};

const HOTMART_PRODUCTS: Record<
  HotmartProductSlug,
  Omit<HotmartProductRecommendation, "reason">
> = {
  "sin-miedo-a-hablar": {
    slug: "sin-miedo-a-hablar",
    title: "Sin Miedo a Hablar",
    type: "CURSO",
    priceLabel: "USD 29",
    priceUsd: 29,
    route: "/sin_miedo_a_hablar",
  },
  "protocolo-respuestas-inteligentes": {
    slug: "protocolo-respuestas-inteligentes",
    title: "Protocolo de Respuestas Inteligentes",
    type: "LIBRO",
    priceLabel: "USD 9,99",
    priceUsd: 9.99,
    route: "/protocolo-de-respuestas-inteligentes",
  },
  "potentes-disparadores-ventas": {
    slug: "potentes-disparadores-ventas",
    title: "Potentes Disparadores de Ventas",
    type: "LIBRO",
    priceLabel: "USD 4,99",
    priceUsd: 4.99,
    route: "/negociacion-y-persuasion",
  },
};

const OBSTACLE_POOL: Record<PrimaryObstacleCode, string[]> = {
  RITMO_ACELERADO: ["authority-pause", "mental-sync", "obligatory-silence", "stability-check"],
  TENSION_FISIOLOGICA: ["stability-check", "functional-volume", "authority-pause", "musical-scale"],
  BLOQUEO_MENTAL: ["structured-minute", "improvisation-challenge", "less-is-more", "key-phrase"],
  MULETILLAS_Y_RODEOS: ["filler-killer", "less-is-more", "structured-minute", "articulation-drill"],
  MONOTONIA_O_BAJO_PESO: ["vocal-tuner", "sentence-closure", "functional-volume", "musical-scale"],
  NINGUNO_CRITICO: ["authority-pause", "sentence-closure", "structured-minute", "instant-feedback"],
};

const ARCHETYPE_POOL: Record<string, string[]> = {
  LIDER_MAGNETICO: ["vocal-tuner", "authority-pause", "functional-volume", "key-phrase"],
  COMANDANTE_ESTRATEGICO: ["sentence-closure", "authority-pause", "less-is-more", "obligatory-silence"],
  PERSUASOR_ALTO_CIERRE: ["sentence-closure", "vocal-tuner", "structured-minute", "improvisation-challenge"],
  ORADOR_VISIONARIO: ["key-phrase", "functional-volume", "mental-sync", "vocal-tuner"],
  COMUNICADOR_CRISTALINO: ["articulation-drill", "less-is-more", "filler-killer", "mental-sync"],
  ANCLA_NEUROVOCAL: ["stability-check", "authority-pause", "obligatory-silence", "functional-volume"],
  AUTORIDAD_ANALITICA: ["structured-minute", "less-is-more", "articulation-drill", "sentence-closure"],
  RESONADOR_EMPATICO: ["vocal-tuner", "mental-sync", "stability-check", "improvisation-challenge"],
};

const PROFESSIONAL_SITUATIONS = [
  "Apertura de una reunión ejecutiva o llamada con un cliente.",
  "Presentación de una propuesta o idea clave frente a tu equipo.",
  "Respuesta directa ante una pregunta inesperada o técnica.",
  "Defensa de precios, plazos o condiciones en una negociación.",
  "Cierre de una intervención con una recomendación concreta.",
  "Explicación breve de un problema complejo en menos de un minuto.",
  "Intervención en una conversación tensa manteniendo calma y claridad.",
];

const STAGE_DEFINITIONS: Array<{
  stageNumber: 1 | 2 | 3 | 4;
  stage: ThirtyDayStageName;
  start: number;
  end: number;
  focus: string;
}> = [
  {
    stageNumber: 1,
    stage: "Fundamentos",
    start: 1,
    end: 7,
    focus: "Intervenir el obstáculo principal y estabilizar hábitos base.",
  },
  {
    stageNumber: 2,
    stage: "Desarrollo",
    start: 8,
    end: 14,
    focus: "Potenciar las capacidades centrales de tu arquetipo y necesidades de desarrollo.",
  },
  {
    stageNumber: 3,
    stage: "Aplicación profesional",
    start: 15,
    end: 21,
    focus: "Transferir el control vocal a situaciones reales de trabajo y negociación.",
  },
  {
    stageNumber: 4,
    stage: "Consolidación y evaluación",
    start: 22,
    end: 30,
    focus: "Consolidar la consistencia diaria y reevaluar tus métricas vocales.",
  },
];

function getExerciseById(id: string): VoiceExercise {
  return VOICE_EXERCISES.find((e) => e.id === id) || VOICE_EXERCISES[0];
}

function selectExerciseAvoidingRecent(
  candidates: string[],
  recentIds: string[],
  completedSet: Set<string>,
  offset: number
): VoiceExercise {
  const ordered = [...candidates];
  // Priorizar ejercicios no completados previamente cuando existan
  ordered.sort((a, b) => Number(completedSet.has(a)) - Number(completedSet.has(b)));

  for (let i = 0; i < ordered.length; i++) {
    const candidate = ordered[(offset + i) % ordered.length];
    if (!recentIds.includes(candidate)) {
      return getExerciseById(candidate);
    }
  }
  return getExerciseById(ordered[offset % ordered.length]);
}

export function selectContextualProductRecommendations(params: {
  obstacleCode: PrimaryObstacleCode;
  archetypeId: string;
  professionalContext?: string | null;
  ownedProducts: HotmartProductSlug[];
}): HotmartProductRecommendation[] {
  const owned = new Set(params.ownedProducts);
  const picks: HotmartProductRecommendation[] = [];

  const addIfUnowned = (slug: HotmartProductSlug, reason: string) => {
    if (owned.has(slug)) return;
    if (picks.some((p) => p.slug === slug)) return;
    picks.push({
      ...HOTMART_PRODUCTS[slug],
      reason,
    });
  };

  if (
    params.obstacleCode === "RITMO_ACELERADO" ||
    params.obstacleCode === "TENSION_FISIOLOGICA" ||
    params.archetypeId === "ANCLA_NEUROVOCAL"
  ) {
    addIfUnowned(
      "sin-miedo-a-hablar",
      "Resuelve la tensión y la aceleración bajo presión con estructura práctica paso a paso."
    );
  }

  if (
    params.obstacleCode === "BLOQUEO_MENTAL" ||
    params.obstacleCode === "MULETILLAS_Y_RODEOS" ||
    params.archetypeId === "AUTORIDAD_ANALITICA" ||
    params.archetypeId === "COMUNICADOR_CRISTALINO"
  ) {
    addIfUnowned(
      "protocolo-respuestas-inteligentes",
      "Aporta marcos concretos para responder sin bloqueos ni rodeos cuando te interpelan."
    );
  }

  const contextLower = (params.professionalContext || "").toLowerCase();
  if (
    params.archetypeId === "PERSUASOR_ALTO_CIERRE" ||
    params.archetypeId === "LIDER_MAGNETICO" ||
    params.archetypeId === "COMANDANTE_ESTRATEGICO" ||
    contextLower.includes("venta") ||
    contextLower.includes("negocia") ||
    contextLower.includes("comercial")
  ) {
    addIfUnowned(
      "potentes-disparadores-ventas",
      "Refuerza tus argumentos de cierre y persuasión en conversaciones comerciales."
    );
  }

  // Máximo 2 recomendaciones para no saturar con los 3 productos a todos los usuarios
  if (picks.length === 0 && owned.size < 3) {
    if (!owned.has("sin-miedo-a-hablar")) {
      addIfUnowned(
        "sin-miedo-a-hablar",
        "Base recomendada para consolidar seguridad y dominio vocal sostenido."
      );
    } else if (!owned.has("protocolo-respuestas-inteligentes")) {
      addIfUnowned(
        "protocolo-respuestas-inteligentes",
        "Siguiente paso recomendado para responder con claridad bajo presión."
      );
    } else {
      addIfUnowned(
        "potentes-disparadores-ventas",
        "Complemento práctico para aplicar tu voz en persuasión y acuerdos."
      );
    }
  }

  return picks.slice(0, 2);
}

export function buildThirtyDayPlan(input: BuildThirtyDayPlanInput): ThirtyDayPlan {
  const archetypeList = Object.values(VOICE_ARCHETYPES);
  const observedArchetype =
    archetypeList.find((a) => a.id === input.observedArchetype?.id) ||
    archetypeList.find((a) => a.id === input.declaredProfile?.archetypeId) ||
    VOICE_ARCHETYPES.COMANDANTE_ESTRATEGICO;

  const obstacleCode: PrimaryObstacleCode = input.primaryObstacle || "NINGUNO_CRITICO";
  const obstacleLabel = OBSTACLE_LABELS[obstacleCode];
  const developmentNeeds = (input.developmentNeeds || []).filter(Boolean);
  const completedExerciseSet = new Set(input.completedExerciseIds || []);
  const ownedProducts = input.ownedProducts || [];

  // Reutilizar PersonalizedTrainingEngine para el arranque del Día 1
  const initialDailyPlan = buildPersonalizedTrainingPlan({
    observedArchetypeId: observedArchetype.id,
    obstacleCode,
    developmentNeeds,
    completedExerciseIds: input.completedExerciseIds,
  });

  const completedMap = new Map<number, string | null>();
  for (const item of input.completedDays || []) {
    if (item.day >= 1 && item.day <= 30) {
      completedMap.set(item.day, item.completedAt ?? null);
    }
  }
  const completedDays = Array.from(completedMap.keys()).sort((a, b) => a - b);

  // El día actual es el primer día pendiente; si el usuario se retrasa, conserva pendientes
  let currentDay = 30;
  for (let d = 1; d <= 30; d++) {
    if (!completedMap.has(d)) {
      currentDay = d;
      break;
    }
  }

  // Analizar métricas anteriores para priorizar prácticas sin interpretarlas como inteligencia/autoridad absoluta
  const latestMetric = input.previousMetrics?.[input.previousMetrics.length - 1];
  const metricNeedsSlowdown = (latestMetric?.wordsPerMinute ?? 0) > 160;
  const metricNeedsFillerCleanup = (latestMetric?.fillerCount ?? 0) >= 4;
  const metricNeedsStability = (latestMetric?.energyStability ?? 100) < 65;

  const obstaclePool = [...OBSTACLE_POOL[obstacleCode]];
  if (metricNeedsSlowdown && !obstaclePool.includes("authority-pause")) {
    obstaclePool.unshift("authority-pause");
  }
  if (metricNeedsFillerCleanup && !obstaclePool.includes("filler-killer")) {
    obstaclePool.unshift("filler-killer");
  }
  if (metricNeedsStability && !obstaclePool.includes("stability-check")) {
    obstaclePool.unshift("stability-check");
  }

  const archetypePool = ARCHETYPE_POOL[observedArchetype.id] || ARCHETYPE_POOL.COMANDANTE_ESTRATEGICO;
  const consolidationPool = [
    "instant-feedback",
    "voice-scanner",
    "structured-minute",
    "authority-pause",
    "sentence-closure",
    "improvisation-challenge",
  ];

  const missions: ThirtyDayMission[] = [];
  const recentExercises: string[] = [];

  for (const stageDef of STAGE_DEFINITIONS) {
    for (let day = stageDef.start; day <= stageDef.end; day++) {
      const offset = day - stageDef.start;
      let exercise: VoiceExercise;
      let objective: string;
      let personalizationReason: string;

      if (stageDef.stageNumber === 1) {
        exercise =
          day === 1 && initialDailyPlan.todaySession[0]
            ? initialDailyPlan.todaySession[0].exercise
            : selectExerciseAvoidingRecent(
                obstaclePool,
                recentExercises.slice(-2),
                completedExerciseSet,
                offset
              );
        objective = `Reducir impacto de "${obstacleLabel}" con práctica guiada (${exercise.title}).`;
        personalizationReason = `Priorizado en Fundamentos por tu obstáculo principal (${obstacleLabel}).`;
      } else if (stageDef.stageNumber === 2) {
        exercise = selectExerciseAvoidingRecent(
          archetypePool,
          recentExercises.slice(-2),
          completedExerciseSet,
          offset
        );
        const needFocus = developmentNeeds[offset % Math.max(1, developmentNeeds.length)];
        objective = needFocus
          ? `Desarrollar "${needFocus}" alineado a ${observedArchetype.name}.`
          : `Fortalecer el perfil ${observedArchetype.name} mediante ${exercise.title}.`;
        personalizationReason = needFocus
          ? `Adaptado a tu arquetipo observado (${observedArchetype.name}) y necesidad: ${needFocus}.`
          : `Orientado a consolidar las fortalezas del arquetipo ${observedArchetype.name}.`;
      } else if (stageDef.stageNumber === 3) {
        const combinedPool = [...archetypePool.slice(0, 2), ...obstaclePool.slice(0, 2)];
        exercise = selectExerciseAvoidingRecent(
          combinedPool,
          recentExercises.slice(-2),
          completedExerciseSet,
          offset
        );
        objective = `Aplicar ${exercise.title} en una conversación profesional real.`;
        personalizationReason = `Combina control de ${obstacleLabel} con el estilo de ${observedArchetype.name}.`;
      } else {
        exercise =
          day === 15 || day === 30
            ? getExerciseById("voice-scanner")
            : selectExerciseAvoidingRecent(
                consolidationPool,
                recentExercises.slice(-2),
                completedExerciseSet,
                offset
              );
        objective =
          day === 30
            ? "Evaluación final: graba una nueva muestra para comparar tu evolución en 30 días."
            : `Consolidar hábitos vocales y medir consistencia (${exercise.title}).`;
        personalizationReason =
          "Etapa final orientada a medir evolución acústica y sostener el cambio sin recaídas.";
      }

      recentExercises.push(exercise.id);

      const isCompleted = completedMap.has(day);
      const status: ThirtyDayMission["status"] = isCompleted
        ? "completed"
        : day === currentDay
        ? "current"
        : "pending";

      missions.push({
        day,
        stage: stageDef.stage,
        stageNumber: stageDef.stageNumber,
        objective,
        exercise,
        durationMinutes: stageDef.stageNumber === 4 ? 8 : 6,
        instructions: exercise.steps.length > 0
          ? exercise.steps
          : [
              `Abre ${exercise.title} en el gimnasio.`,
              "Realiza una toma enfocada aplicando la consigna del día.",
              "Registra tu cumplimiento al finalizar.",
            ],
        professionalSituation:
          PROFESSIONAL_SITUATIONS[(day - 1) % PROFESSIONAL_SITUATIONS.length],
        completionCriteria: `Completar ${exercise.title} y registrar tu avance del Día ${day}.`,
        personalizationReason,
        status,
        completedAt: completedMap.get(day) ?? null,
      });
    }
  }

  const stages: ThirtyDayStageSummary[] = STAGE_DEFINITIONS.map((def) => {
    const stageMissions = missions.filter((m) => m.stageNumber === def.stageNumber);
    return {
      stageNumber: def.stageNumber,
      stage: def.stage,
      dayRange: `Días ${def.start}–${def.end}`,
      focus: def.focus,
      completedCount: stageMissions.filter((m) => m.status === "completed").length,
      totalDays: stageMissions.length,
    };
  });

  const recommendedProducts = selectContextualProductRecommendations({
    obstacleCode,
    archetypeId: observedArchetype.id,
    professionalContext: input.professionalContext,
    ownedProducts,
  });

  return {
    declaredArchetypeId: input.declaredProfile?.archetypeId ?? null,
    observedArchetypeId: observedArchetype.id,
    observedArchetypeName: observedArchetype.name,
    observedArchetypeCode: observedArchetype.code,
    obstacleCode,
    obstacleLabel,
    developmentNeeds,
    commercialPriority: input.commercialPriority ?? null,
    currentDay,
    completedDays,
    stages,
    missions,
    recommendedProducts,
    ownedProducts,
  };
}
