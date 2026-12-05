import type { VoiceMetrics } from "@/domain/voice/VoiceMetrics";
import type { AuthorityScore } from "@/domain/authority/AuthorityScore";

export type DynamicFeedbackInput = {
  transcript: string;
  metrics: VoiceMetrics;
  authorityScore?: AuthorityScore;
  exerciseContext?: {
    id: string;
    title: string;
    goal: string;
    metrics: string[];
  };
};

export type DynamicFeedbackOutput = {
  diagnostico: string;
  score_seguridad: number;
  score_claridad: number;
  score_estructura: number;
  rephrase_optimized: string;
  lo_que_suma: string[];
  lo_que_resta: string[];
  decision: string;
  payoff: string;
};

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Generador determinista de feedback vocal (sin IA / sin llamadas a OpenAI).
 * Calcula sub-scores y recomendaciones a partir de métricas acústicas reales (DSP).
 */
export async function generateDynamicFeedback(
  input: DynamicFeedbackInput
): Promise<DynamicFeedbackOutput> {
  const { metrics, authorityScore } = input;

  // 1. Score de seguridad (estabilidad de energía + entonación descendente + rango F0)
  let seguridad = 55;
  if (typeof metrics.energyStability === "number") {
    seguridad += (metrics.energyStability - 0.5) * 50;
  }
  if (typeof metrics.fallingIntonationScore === "number") {
    seguridad += (metrics.fallingIntonationScore - 50) * 0.35;
  }
  if (typeof metrics.pitchVariation === "number") {
    if (metrics.pitchVariation >= 25 && metrics.pitchVariation <= 120) {
      seguridad += 10;
    } else if (metrics.pitchVariation < 15) {
      seguridad -= 10;
    }
  }

  // 2. Score de claridad (timbre espectral + presencia de voz)
  let claridad = 55;
  if (typeof metrics.spectralBand2Score === "number") {
    claridad += (metrics.spectralBand2Score - 50) * 0.4;
  }
  if (typeof metrics.spectralBand1Score === "number") {
    claridad += (metrics.spectralBand1Score - 50) * 0.25;
  }
  if (typeof metrics.energyStability === "number") {
    claridad += (metrics.energyStability - 0.5) * 20;
  }

  // 3. Score de estructura (pausas estratégicas vs silencios incómodos)
  let estructura = 55;
  if (metrics.strategicPauses >= 2) {
    estructura += Math.min(25, metrics.strategicPauses * 7);
  } else if (metrics.pauseCount === 0) {
    estructura -= 15;
  }
  if (metrics.avgPauseDuration >= 0.35 && metrics.avgPauseDuration <= 1.2) {
    estructura += 12;
  }
  if (metrics.awkwardSilences > 0) {
    estructura -= Math.min(25, metrics.awkwardSilences * 10);
  }

  const score_seguridad = clampScore(seguridad);
  const score_claridad = clampScore(claridad);
  const score_estructura = clampScore(estructura);

  const lo_que_suma: string[] = [...(authorityScore?.strengths ?? [])];
  const lo_que_resta: string[] = [...(authorityScore?.weaknesses ?? [])];

  if (lo_que_suma.length === 0) {
    if (typeof metrics.energyStability === "number" && metrics.energyStability >= 0.65) {
      lo_que_suma.push("Estabilidad de volumen sostenida durante la intervención");
    }
    if (metrics.strategicPauses >= 2) {
      lo_que_suma.push(`${metrics.strategicPauses} pausas estratégicas detectadas entre ideas`);
    }
    if (typeof metrics.fallingIntonationScore === "number" && metrics.fallingIntonationScore >= 60) {
      lo_que_suma.push("Cierres tonales firmes al final de las frases");
    }
    if (lo_que_suma.length === 0) {
      lo_que_suma.push("Señal vocal capturada correctamente para calibración base");
    }
  }

  if (lo_que_resta.length === 0) {
    if (metrics.pauseCount === 0) {
      lo_que_resta.push("Ausencia de pausas respiratorias entre bloques de habla");
    }
    if (metrics.awkwardSilences > 0) {
      lo_que_resta.push(`${metrics.awkwardSilences} silencio(s) prolongado(s) (>2s) que cortan el ritmo`);
    }
    if (typeof metrics.energyStability === "number" && metrics.energyStability < 0.55) {
      lo_que_resta.push("Fluctuación en la proyección de energía vocal");
    }
    if (lo_que_resta.length === 0) {
      lo_que_resta.push("Margen de optimización en modulación tonal y pausas");
    }
  }

  const adjustmentMap: Record<string, string> = {
    PAUSE_MORE: "Introduce pausas de 0.5 a 1.0 segundo al cerrar cada idea principal.",
    INCREASE_ENERGY: "Sostén la proyección abdominal hasta la última sílaba de cada frase.",
    STABILIZE_PITCH: "Evita elevar el tono al final de afirmaciones; cierra con inflexión descendente.",
    SLOW_DOWN: "Reduce la densidad continua y respira antes de iniciar un nuevo argumento.",
    REDUCE_REPETITIONS: "Mantén frases directas y concretas con pausas limpias.",
    SIMPLIFY_SENTENCES: "Divide tus intervenciones en bloques cortos de 5 a 8 segundos.",
    VARY_PACE: "Alterna bloques de ritmo firme con pausas breves para dar énfasis.",
  };

  const priorityKey = authorityScore?.priorityAdjustment ?? "PAUSE_MORE";
  const decision = adjustmentMap[priorityKey] || adjustmentMap.PAUSE_MORE;

  const levelLabel =
    authorityScore?.level === "HIGH"
      ? "proyección sólida y controlada"
      : authorityScore?.level === "MEDIUM"
      ? "base funcional con margen de ajuste técnico"
      : "inestabilidad en pausas o proyección vocal";

  const diagnostico = `Análisis acústico local completado: ${levelLabel}. Pausas detectadas: ${metrics.pauseCount} (promedio ${metrics.avgPauseDuration}s).`;

  return {
    diagnostico,
    score_seguridad,
    score_claridad,
    score_estructura,
    rephrase_optimized: "Modo acústico activo: enfoca la siguiente toma en pausas limpias y cierre tonal descendente.",
    lo_que_suma,
    lo_que_resta,
    decision,
    payoff: "Reporte acústico CORE Scan™ generado localmente (sin IA).",
  };
}
