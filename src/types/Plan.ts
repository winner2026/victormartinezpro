/**
 * Plan types - Commercial Validation Configuration
 * FREE: USD 0 -> 3 análisis totales, sin historial permanente ni comparación
 * STARTER: USD 12/mes -> 30 análisis/mes, historial permanente, comparación y multidispositivo
 * PREMIUM: Deshabilitado comercialmente durante la validación de STARTER
 */

export type PlanType = "FREE" | "STARTER" | "PREMIUM";

export type PlanFeatures = {
  // Analysis limits
  maxAnalysesTotal: number;      // Total lifetime limit (-1 = no limit)
  maxAnalysesPerMonth: number;   // Monthly limit (-1 = no limit)

  // Protocol access
  protocolDays: number;          // 7, 21, or 30 days

  // Features
  hasVideoAnalysis: boolean;     // Video + posture analysis
  hasSpectralAnalysis: boolean;  // Acoustic spectral metrics (local DSP)
  hasPostureMetrics: boolean;    // Executive status metrics
  hasCourses: boolean;           // Access to training courses
  hasHistory: boolean;           // Permanent session history (STARTER+)
  hasReRecord: boolean;          // Evolution comparison between sessions (STARTER+)
  isAvailableForPurchase: boolean;
};

export const PLAN_CONFIGS: Record<PlanType, PlanFeatures> = {
  FREE: {
    maxAnalysesTotal: 3,
    maxAnalysesPerMonth: -1,
    protocolDays: 7,
    hasVideoAnalysis: false,
    hasSpectralAnalysis: true,
    hasPostureMetrics: false,
    hasCourses: false,
    hasHistory: false,
    hasReRecord: false,
    isAvailableForPurchase: false,
  },
  STARTER: {
    maxAnalysesTotal: -1,
    maxAnalysesPerMonth: 30,
    protocolDays: 30,
    hasVideoAnalysis: false,
    hasSpectralAnalysis: true,
    hasPostureMetrics: false,
    hasCourses: true,
    hasHistory: true,
    hasReRecord: true,
    isAvailableForPurchase: true,
  },
  PREMIUM: {
    maxAnalysesTotal: -1,
    maxAnalysesPerMonth: 30,
    protocolDays: 30,
    hasVideoAnalysis: false,
    hasSpectralAnalysis: true,
    hasPostureMetrics: false,
    hasCourses: true,
    hasHistory: true,
    hasReRecord: true,
    isAvailableForPurchase: false, // Deshabilitado comercialmente hasta validar STARTER
  },
};

export const STARTER_OFFER = {
  plan: "STARTER" as const,
  name: "STARTER",
  priceUsd: 12,
  priceLabel: "USD 12 / mes",
  monthlyAnalyses: 30,
  enabled: true,
};

export function isPlanAvailableForPurchase(plan: PlanType): boolean {
  return PLAN_CONFIGS[plan]?.isAvailableForPurchase ?? false;
}

export function migrateLegacyPlan(oldPlan: string): PlanType {
  const mapping: Record<string, PlanType> = {
    FREE: "FREE",
    STARTER: "STARTER",
    PREMIUM: "PREMIUM",
    VOICE_WEEKLY: "STARTER",
    VOICE_MONTHLY: "STARTER",
    COACHING: "PREMIUM",
  };
  return mapping[oldPlan] || "FREE";
}

export type Plan = {
  type: PlanType;
  features: PlanFeatures;
};
