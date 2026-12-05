import { ADSInput, ADSOutput } from '@/domain/authority/ADS/types';
import { normalizeMetricsForAnalyst } from '@/domain/authority/ADS/rules';

/**
 * Evaluador determinista de señales de autoridad (sin IA / sin llamadas a OpenAI).
 */
export async function runAuthorityAnalyst(input: ADSInput): Promise<ADSOutput> {
  const normalized = normalizeMetricsForAnalyst(input.metrics);
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const riskFlags: ADSOutput['risk_flags'] = [];
  const recommendedProtocol: ADSOutput['recommended_protocol'] = [];

  if (normalized.energy_stability === 'OPTIMAL') {
    strengths.push('Estabilidad energética dentro de rango óptimo');
  } else {
    weaknesses.push('Estabilidad energética por debajo de rango óptimo');
    riskFlags.push('LOW_ENERGY');
    recommendedProtocol.push('BREATHING_SSSS');
  }

  if (normalized.pitch_variance === 'OPTIMAL') {
    strengths.push('Variabilidad tonal equilibrada');
  } else {
    weaknesses.push('Rango tonal reducido');
    riskFlags.push('MONOTONE');
    recommendedProtocol.push('POWER_STATEMENT');
  }

  if (normalized.pause_ratio === 'OPTIMAL') {
    strengths.push('Distribución de pausas equilibrada');
  } else {
    weaknesses.push('Uso insuficiente o irregular de pausas');
    recommendedProtocol.push('PAUSE_CONTROL');
  }

  const score: ADSOutput['authority_score'] =
    strengths.length >= 2 && weaknesses.length === 0
      ? 'HIGH'
      : strengths.length >= 1
      ? 'MEDIUM'
      : 'LOW';

  return {
    decision_allowed: true,
    confidence: 'medium',
    authority_score: score,
    signal_breakdown: {
      strengths,
      weaknesses,
    },
    risk_flags: riskFlags,
    recommended_protocol: recommendedProtocol,
    hitl_required: false,
  };
}
