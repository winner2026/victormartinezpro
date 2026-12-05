export interface ExecutorContext {
  experience_level: 'junior' | 'mid' | 'senior' | 'executive';
  use_case: 'presentation' | 'sales' | 'leadership' | 'interview';
  language: 'es';
}

export interface ExecutorMetrics {
  wpm: number;
  pause_ratio: number;
  filler_rate: number;
  pitch_variance: number;
  energy_stability: number;
}

export interface ExecutorThresholds {
  wpm_optimal: [number, number];
  pause_ratio_optimal: [number, number];
  filler_rate_max: number;
  pitch_variance_min: number;
  energy_stability_min: number;
}

export interface ExecutorInput {
  task: "INTERPRET_VOCAL_AUTHORITY_SIGNALS";
  context: ExecutorContext;
  metrics: ExecutorMetrics;
  thresholds: ExecutorThresholds;
}

export type RiskFlag =
  | 'UPWARD_INFLECTION'
  | 'RUSHING'
  | 'MONOTONE'
  | 'LOW_ENERGY'
  | 'OVER_CONTROLLED';

export type RecommendedProtocol =
  | 'BREATHING_SSSS'
  | 'POWER_STATEMENT'
  | 'PAUSE_CONTROL'
  | 'PITCH_RANGE'
  | 'ENERGY_ANCHOR';

export interface ExecutorOutput {
  interpretable: boolean;
  signal_breakdown: {
    strengths: string[];
    weaknesses: string[];
  };
  risk_flags: RiskFlag[];
  recommended_protocol: RecommendedProtocol[];
  notes: string;
}

/**
 * Ejecutor determinista de señales de autoridad (sin IA / sin llamadas a OpenAI).
 */
export async function executeAuthoritySignalAnalysis(
  input: ExecutorInput
): Promise<ExecutorOutput> {
  const { metrics, thresholds } = input;
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const risk_flags: RiskFlag[] = [];
  const recommended_protocol: RecommendedProtocol[] = [];

  if (metrics.energy_stability >= thresholds.energy_stability_min) {
    strengths.push('Estabilidad energética dentro de umbral');
  } else {
    weaknesses.push('Estabilidad energética por debajo de umbral');
    risk_flags.push('LOW_ENERGY');
    recommended_protocol.push('ENERGY_ANCHOR');
  }

  if (metrics.pitch_variance >= thresholds.pitch_variance_min) {
    strengths.push('Variación tonal suficiente');
  } else {
    weaknesses.push('Variación tonal limitada');
    risk_flags.push('MONOTONE');
    recommended_protocol.push('PITCH_RANGE');
  }

  const [pauseMin, pauseMax] = thresholds.pause_ratio_optimal;
  if (metrics.pause_ratio >= pauseMin && metrics.pause_ratio <= pauseMax) {
    strengths.push('Ratio de pausas óptimo');
  } else {
    weaknesses.push('Ratio de pausas fuera de rango óptimo');
    recommended_protocol.push('PAUSE_CONTROL');
  }

  return {
    interpretable: true,
    signal_breakdown: { strengths, weaknesses },
    risk_flags,
    recommended_protocol,
    notes: 'Evaluación determinista ejecutada localmente (IA desactivada).',
  };
}
