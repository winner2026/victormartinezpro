import { VOICE_EXERCISES, type VoiceExercise } from "@/domain/training/VoiceExercises";
import {
  VOICE_ARCHETYPES,
  type PrimaryObstacleCode,
} from "@/domain/archetype/ArchetypeEngine";

export interface PersonalizedExerciseStep {
  order: number;
  exercise: VoiceExercise;
  durationMinutes: number;
  reason: string;
  completedBefore: boolean;
}

export interface PersonalizedTrainingPlan {
  archetypeId: string;
  archetypeName: string;
  archetypeCode: string;
  obstacleCode: PrimaryObstacleCode;
  obstacleLabel: string;
  totalMinutes: number;
  todaySession: PersonalizedExerciseStep[];
}

const OBSTACLE_LABELS: Record<PrimaryObstacleCode, string> = {
  RITMO_ACELERADO: "Ritmo acelerado bajo presión",
  TENSION_FISIOLOGICA: "Tensión fisiológica y control del aire",
  BLOQUEO_MENTAL: "Bloqueo al responder sin preparación",
  MULETILLAS_Y_RODEOS: "Muletillas y rodeos estructurales",
  MONOTONIA_O_BAJO_PESO: "Falta de proyección o matices",
  NINGUNO_CRITICO: "Refinamiento y consistencia vocal",
};

const OBSTACLE_EXERCISE_PRIORITIES: Record<
  PrimaryObstacleCode,
  Array<{ id: string; duration: number; reason: string }>
> = {
  RITMO_ACELERADO: [
    {
      id: "authority-pause",
      duration: 5,
      reason: "Frena la aceleración integrando pausas deliberadas de 3 segundos.",
    },
    {
      id: "mental-sync",
      duration: 7,
      reason: "Calibra tu velocidad interna para sostener un tempo constante.",
    },
    {
      id: "obligatory-silence",
      duration: 5,
      reason: "Entrena la calma ante el silencio sin apresurarte a hablar.",
    },
  ],
  TENSION_FISIOLOGICA: [
    {
      id: "stability-check",
      duration: 5,
      reason: "Estabiliza el flujo de aire y reduce el temblor laríngeo.",
    },
    {
      id: "functional-volume",
      duration: 6,
      reason: "Desarrolla proyección firme sin forzar ni tensar la garganta.",
    },
    {
      id: "authority-pause",
      duration: 5,
      reason: "Permite respirar y anclarte antes de cada intervención.",
    },
  ],
  BLOQUEO_MENTAL: [
    {
      id: "structured-minute",
      duration: 6,
      reason: "Da una estructura fija (Intro, Cuerpo, Cierre) para no quedarte en blanco.",
    },
    {
      id: "improvisation-challenge",
      duration: 5,
      reason: "Entrena agilidad mental para sostener el hilo bajo presión.",
    },
    {
      id: "less-is-more",
      duration: 5,
      reason: "Te enseña a destilar la idea central en una sola frase clara.",
    },
  ],
  MULETILLAS_Y_RODEOS: [
    {
      id: "filler-killer",
      duration: 5,
      reason: "Elimina expresiones innecesarias («eh», «este», «o sea») en tiempo real.",
    },
    {
      id: "less-is-more",
      duration: 6,
      reason: "Entrena economía verbal y síntesis directa sin rodeos.",
    },
    {
      id: "structured-minute",
      duration: 6,
      reason: "Ordena tu respuesta en bloques claros y breves.",
    },
  ],
  MONOTONIA_O_BAJO_PESO: [
    {
      id: "vocal-tuner",
      duration: 5,
      reason: "Rompe la monotonía desarrollando variación melódica al hablar.",
    },
    {
      id: "functional-volume",
      duration: 6,
      reason: "Aumenta la energía y presencia física de tu voz.",
    },
    {
      id: "sentence-closure",
      duration: 6,
      reason: "Fortalece los finales de frase con tono descendente de autoridad.",
    },
  ],
  NINGUNO_CRITICO: [
    {
      id: "sentence-closure",
      duration: 5,
      reason: "Consolida cierres firmes que proyectan certeza.",
    },
    {
      id: "structured-minute",
      duration: 6,
      reason: "Mantiene precisión temporal y orden ejecutivo.",
    },
    {
      id: "instant-feedback",
      duration: 5,
      reason: "Afina tu autopercepción vocal escuchando tu propia señal.",
    },
  ],
};

const ARCHETYPE_EXERCISE_PRIORITIES: Record<
  string,
  Array<{ id: string; duration: number; reason: string }>
> = {
  LIDER_MAGNETICO: [
    {
      id: "authority-pause",
      duration: 5,
      reason: "Refuerza los silencios de poder propios del Líder Magnético.",
    },
    {
      id: "sentence-closure",
      duration: 6,
      reason: "Cierra ideas con firmeza sin necesidad de elevar el volumen.",
    },
    {
      id: "obligatory-silence",
      duration: 5,
      reason: "Proyecta serenidad y presencia antes de responder.",
    },
  ],
  COMANDANTE_ESTRATEGICO: [
    {
      id: "less-is-more",
      duration: 5,
      reason: "Economía verbal estricta para escenarios de directorio y decisión.",
    },
    {
      id: "structured-minute",
      duration: 7,
      reason: "Respuestas estructuradas con firmeza y sin divagaciones.",
    },
    {
      id: "improvisation-challenge",
      duration: 5,
      reason: "Simulación ejecutiva ante preguntas imprevistas bajo presión.",
    },
  ],
  PERSUASOR_ALTO_CIERRE: [
    {
      id: "sentence-closure",
      duration: 6,
      reason: "Elimina el tono interrogativo final al presentar precios o acuerdos.",
    },
    {
      id: "authority-pause",
      duration: 5,
      reason: "Usa micro-pausas estratégicas tras plantear una propuesta.",
    },
    {
      id: "filler-killer",
      duration: 5,
      reason: "Mantiene convicción limpia al manejar objeciones comerciales.",
    },
  ],
  ORADOR_VISIONARIO: [
    {
      id: "vocal-tuner",
      duration: 5,
      reason: "Amplía el rango melódico para sostener la atención del público.",
    },
    {
      id: "functional-volume",
      duration: 6,
      reason: "Proyección energética controlada sin fatigar la voz.",
    },
    {
      id: "improvisation-challenge",
      duration: 6,
      reason: "Fluidez narrativa continua en presentaciones.",
    },
  ],
  COMUNICADOR_CRISTALINO: [
    {
      id: "articulation-drill",
      duration: 5,
      reason: "Dicción nítida y precisión consonántica.",
    },
    {
      id: "filler-killer",
      duration: 5,
      reason: "Erradica muletillas de transición para sonar impecable.",
    },
    {
      id: "structured-minute",
      duration: 6,
      reason: "Estructura clara de principio a fin.",
    },
  ],
  ANCLA_NEUROVOCAL: [
    {
      id: "stability-check",
      duration: 5,
      reason: "Anclaje respiratorio para disolver la tensión y el temblor.",
    },
    {
      id: "authority-pause",
      duration: 5,
      reason: "Regula el ritmo cuando aparece la ansiedad al hablar.",
    },
    {
      id: "obligatory-silence",
      duration: 5,
      reason: "Desactiva el miedo al silencio en grupo.",
    },
  ],
  AUTORIDAD_ANALITICA: [
    {
      id: "structured-minute",
      duration: 6,
      reason: "Jerarquiza tus ideas: titular primero, evidencia después.",
    },
    {
      id: "vocal-tuner",
      duration: 5,
      reason: "Evita el aplanamiento melódico al exponer datos técnicos.",
    },
    {
      id: "less-is-more",
      duration: 6,
      reason: "Sintetiza argumentos complejos para quienes deciden.",
    },
  ],
  RESONADOR_EMPATICO: [
    {
      id: "musical-scale",
      duration: 5,
      reason: "Enriquece los armónicos y la calidez de tu timbre.",
    },
    {
      id: "sentence-closure",
      duration: 6,
      reason: "Combina cercanía relacional con límites firmes y claros.",
    },
    {
      id: "instant-feedback",
      duration: 5,
      reason: "Calibra tu tono real escuchando el retorno de tu voz.",
    },
  ],
};

function findExerciseById(id: string): VoiceExercise | undefined {
  return VOICE_EXERCISES.find((e) => e.id === id);
}

/**
 * Construye la sesión personalizada de hoy (3 ejercicios priorizados) considerando:
 * 1. Arquetipo vocal observado
 * 2. Obstáculo principal (peso prioritario)
 * 3. Necesidades de desarrollo
 * 4. Historial de ejercicios completados y debilidades anteriores
 */
export function buildPersonalizedTrainingPlan(params: {
  observedArchetypeId?: string | null;
  obstacleCode?: PrimaryObstacleCode | null;
  developmentNeeds?: string[];
  completedExerciseIds?: string[];
  lastSessionWeaknesses?: string[];
}): PersonalizedTrainingPlan {
  const archetypeId =
    params.observedArchetypeId && VOICE_ARCHETYPES[params.observedArchetypeId]
      ? params.observedArchetypeId
      : "LIDER_MAGNETICO";
  const archetype = VOICE_ARCHETYPES[archetypeId];
  const obstacleCode: PrimaryObstacleCode = params.obstacleCode || "NINGUNO_CRITICO";
  const completedSet = new Set(params.completedExerciseIds || []);
  const weaknessesText = (params.lastSessionWeaknesses || []).join(" ").toLowerCase();

  // Pool combinado ponderando Obstáculo Principal (prioridad alta) + Arquetipo + Debilidades previas
  const scored = new Map<
    string,
    { exercise: VoiceExercise; score: number; duration: number; reason: string }
  >();

  const addCandidate = (
    id: string,
    baseWeight: number,
    duration: number,
    reason: string
  ) => {
    const ex = findExerciseById(id);
    if (!ex) return;
    const prev = scored.get(id);
    const completionPenalty = completedSet.has(id) ? -70 : 0;
    const weaknessBoost =
      (weaknessesText.includes("pausa") && id === "authority-pause") ||
      (weaknessesText.includes("rápid") && id === "mental-sync") ||
      (weaknessesText.includes("muletilla") && id === "filler-killer") ||
      (weaknessesText.includes("energ") && id === "functional-volume") ||
      (weaknessesText.includes("tono") && id === "vocal-tuner")
        ? 20
        : 0;

    const totalScore = (prev ? prev.score : 0) + baseWeight + (prev ? 0 : completionPenalty + weaknessBoost);
    scored.set(id, {
      exercise: ex,
      score: totalScore,
      duration: prev ? prev.duration : duration,
      reason: prev ? prev.reason : reason,
    });
  };

  // 1. Peso dominante del Obstáculo Principal
  const obstacleList = OBSTACLE_EXERCISE_PRIORITIES[obstacleCode] || [];
  obstacleList.forEach((item, idx) => {
    addCandidate(item.id, 100 - idx * 25, item.duration, item.reason);
  });

  // 2. Peso del Arquetipo Vocal Observado
  const archetypeList = ARCHETYPE_EXERCISE_PRIORITIES[archetypeId] || [];
  archetypeList.forEach((item, idx) => {
    addCandidate(item.id, 35 - idx * 10, item.duration, item.reason);
  });

  // 3. Necesidades de desarrollo declaradas
  for (const need of params.developmentNeeds || []) {
    const n = need.toLowerCase();
    if (n.includes("respir") || n.includes("presión")) {
      addCandidate("stability-check", 20, 5, "Refuerza tu control respiratorio bajo presión.");
    }
    if (n.includes("síntesis") || n.includes("muletilla")) {
      addCandidate("filler-killer", 20, 5, "Limpia muletillas y mejora la precisión.");
    }
  }

  const ranked = Array.from(scored.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const todaySession: PersonalizedExerciseStep[] = ranked.map((item, idx) => ({
    order: idx + 1,
    exercise: item.exercise,
    durationMinutes: item.duration,
    reason: item.reason,
    completedBefore: completedSet.has(item.exercise.id),
  }));

  const totalMinutes = todaySession.reduce(
    (sum, step) => sum + step.durationMinutes,
    0
  );

  return {
    archetypeId: archetype.id,
    archetypeName: archetype.name,
    archetypeCode: archetype.code,
    obstacleCode,
    obstacleLabel: OBSTACLE_LABELS[obstacleCode],
    totalMinutes,
    todaySession,
  };
}
