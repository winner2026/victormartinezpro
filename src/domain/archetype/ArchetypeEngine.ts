/**
 * Motor Bioacústico de Arquetipos de Voz (ArchetypeEngine v2.0)
 * Clasificación vectorial determinista basada en 7 dimensiones normalizadas (0-100),
 * separación estricta entre capa vocal y capa comercial, e independencia entre
 * Perfil Declarado (12 preguntas) y Perfil Vocal Observado (grabación 15s).
 */

export type DimensionKey =
  | "leadership"
  | "strategy"
  | "sales"
  | "oratory"
  | "clarity"
  | "regulation"
  | "empathy";

export type DimensionScores = Record<DimensionKey, number>;

export type PrimaryObstacleCode =
  | "RITMO_ACELERADO"
  | "BLOQUEO_MENTAL"
  | "TENSION_FISIOLOGICA"
  | "MULETILLAS_Y_RODEOS"
  | "MONOTONIA_O_BAJO_PESO"
  | "NINGUNO_CRITICO";

export type CommercialPriorityLevel =
  | "CRITICA"
  | "ALTA"
  | "ESTRATEGICA"
  | "EXPLORATORIA";

export type PainContextCode =
  | "COMERCIAL"
  | "CRECIMIENTO"
  | "VISIBILIDAD"
  | "REGULACION"
  | "GENERAL";

export interface AcousticTargetVector {
  wpmRange: [number, number];
  pauseDurationSec: number;
  pauseFrequencyPerMin: number;
  pitchVariationHz: number;
  energyStability: number;
  fillerToleranceMaxPct: number;
}

export interface VoiceArchetype {
  id: string;
  name: string;
  code: string;
  tagline: string;
  description: string;
  themeColor: string;
  glowColor: string;
  badgeGrade: string;
  acousticVector: AcousticTargetVector;
  coreDimensions: {
    consistency: number;
    clarity: number;
    rhythm: number;
    authority: number;
    regulation: number;
  };
  recommendedTrainingFocus: string;
  actionablePrescription: string;
}

export interface ArchetypeScoreEntry {
  archetypeId: string;
  code: string;
  name: string;
  score: number;
  primaryDimensionScore: number;
  secondaryDimensionScore: number;
}

export interface DeclaredDiagnosticResult {
  status: "COMPLETE" | "INSUFFICIENT_DATA";
  validStructuralAnswers: number;
  declaredProfile: {
    archetype: VoiceArchetype | null;
    rawDimensions: DimensionScores;
    normalizedDimensions: DimensionScores;
    topDimensions: DimensionKey[];
    archetypeScores: ArchetypeScoreEntry[];
  };
  primaryObstacle: {
    code: PrimaryObstacleCode;
    label: string;
    detail: string;
  };
  developmentNeeds: string[];
  commercialPriority: {
    priority: CommercialPriorityLevel;
    primaryPainContext: PainContextCode;
  };
}

export interface ObservedVoiceProfileResult {
  archetype: VoiceArchetype;
  comparison: ReturnType<typeof calculateAcousticDistance>;
  allScores: Array<{
    archetypeId: string;
    code: string;
    name: string;
    matchScore: number;
  }>;
}

export interface IntegratedDiagnosticResult {
  declaredDiagnostic: DeclaredDiagnosticResult;
  observedVoiceProfile: ObservedVoiceProfileResult;
  aligned: boolean | null;
  integrationSummary: string;
}

// Catálogo de 8 Arquetipos Forenses Distintos
export const VOICE_ARCHETYPES: Record<string, VoiceArchetype> = {
  LIDER_MAGNETICO: {
    id: "LIDER_MAGNETICO",
    name: "Líder Magnético",
    code: "ARC-01-LM",
    tagline: "Autoridad serena que inspira respeto natural sin alzar la voz",
    description:
      "Voz con gran resonancia pectoral, tempo deliberado y silencios de poder que capturan la atención sin esfuerzo.",
    themeColor: "#10b981",
    glowColor: "rgba(16, 185, 129, 0.6)",
    badgeGrade: "A+",
    acousticVector: {
      wpmRange: [122, 138],
      pauseDurationSec: 1.1,
      pauseFrequencyPerMin: 12,
      pitchVariationHz: 35,
      energyStability: 0.82,
      fillerToleranceMaxPct: 1.5,
    },
    coreDimensions: {
      consistency: 19,
      clarity: 16,
      rhythm: 22,
      authority: 15,
      regulation: 14,
    },
    recommendedTrainingFocus: "Anclaje de diafragma y pausas de soberanía de 1.2s",
    actionablePrescription:
      "Disminuir la velocidad en aperturas y rematar frases con inflexión tonal descendente.",
  },

  COMANDANTE_ESTRATEGICO: {
    id: "COMANDANTE_ESTRATEGICO",
    name: "Comandante Estratégico",
    code: "ARC-02-CE",
    tagline: "Firmeza ejecutiva implacable para escenarios de directorio y crisis",
    description:
      "Cadencia marcial, economía verbal estricta y modulación libre de titubeos diseñada para la toma de decisiones críticas.",
    themeColor: "#0ea5e9",
    glowColor: "rgba(14, 165, 233, 0.6)",
    badgeGrade: "A",
    acousticVector: {
      wpmRange: [120, 134],
      pauseDurationSec: 1.3,
      pauseFrequencyPerMin: 14,
      pitchVariationHz: 28,
      energyStability: 0.86,
      fillerToleranceMaxPct: 0.8,
    },
    coreDimensions: {
      consistency: 18,
      clarity: 17,
      rhythm: 20,
      authority: 15,
      regulation: 15,
    },
    recommendedTrainingFocus: "Puntuación acústica y cierre quirúrgico de enunciados",
    actionablePrescription:
      "Eliminar conectores dubitativos y sostener la mirada durante la pausa previa a la cifra clave.",
  },

  PERSUASOR_ALTO_CIERRE: {
    id: "PERSUASOR_ALTO_CIERRE",
    name: "Persuasor de Alto Cierre",
    code: "ARC-03-PAC",
    tagline: "Inflexión psicológica descendente que desactiva objeciones y cierra acuerdos",
    description:
      "Ritmo modulado con micro-pausas estratégicas que generan anticipación y transmiten convicción absoluta.",
    themeColor: "#f59e0b",
    glowColor: "rgba(245, 158, 11, 0.6)",
    badgeGrade: "A",
    acousticVector: {
      wpmRange: [136, 152],
      pauseDurationSec: 0.85,
      pauseFrequencyPerMin: 16,
      pitchVariationHz: 48,
      energyStability: 0.76,
      fillerToleranceMaxPct: 1.2,
    },
    coreDimensions: {
      consistency: 17,
      clarity: 16,
      rhythm: 24,
      authority: 14,
      regulation: 13,
    },
    recommendedTrainingFocus: "Tono descendente de certeza en propuestas económicas",
    actionablePrescription:
      "Evitar el tono interrogativo final (uptalk) al mencionar precios o compromisos.",
  },

  ORADOR_VISIONARIO: {
    id: "ORADOR_VISIONARIO",
    name: "Orador Visionario",
    code: "ARC-04-OV",
    tagline: "Energía vibrante y amplitud armónica que conmueve y moviliza multitudes",
    description:
      "Gran rango melódico, variaciones rítmicas intencionales y proyección faríngea que domina espacios físicos y digitales.",
    themeColor: "#8b5cf6",
    glowColor: "rgba(139, 92, 246, 0.6)",
    badgeGrade: "A+",
    acousticVector: {
      wpmRange: [142, 164],
      pauseDurationSec: 1.05,
      pauseFrequencyPerMin: 15,
      pitchVariationHz: 65,
      energyStability: 0.74,
      fillerToleranceMaxPct: 2.0,
    },
    coreDimensions: {
      consistency: 16,
      clarity: 15,
      rhythm: 25,
      authority: 13,
      regulation: 14,
    },
    recommendedTrainingFocus: "Apertura laríngea y curva melódica en transiciones",
    actionablePrescription:
      "Modular de suave a potente para marcar los clímax de la narrativa.",
  },

  COMUNICADOR_CRISTALINO: {
    id: "COMUNICADOR_CRISTALINO",
    name: "Comunicador Cristalino",
    code: "ARC-05-CC",
    tagline: "Estructura impecable y dicción nítida donde cada palabra cuenta",
    description:
      "Alineación fono-respiratoria perfecta, velocidad estable y claridad de consonantes ideal para consultores, docentes y técnicos.",
    themeColor: "#06b6d4",
    glowColor: "rgba(6, 182, 212, 0.6)",
    badgeGrade: "A+",
    acousticVector: {
      wpmRange: [130, 144],
      pauseDurationSec: 0.65,
      pauseFrequencyPerMin: 18,
      pitchVariationHz: 38,
      energyStability: 0.84,
      fillerToleranceMaxPct: 0.5,
    },
    coreDimensions: {
      consistency: 19,
      clarity: 17,
      rhythm: 23,
      authority: 12,
      regulation: 14,
    },
    recommendedTrainingFocus:
      "Apertura mandibular y erradicación total de muletillas de transición",
    actionablePrescription:
      "Sustituir 'o sea' y 'este' por pausas silenciosas de 0.5 segundos.",
  },

  ANCLA_NEUROVOCAL: {
    id: "ANCLA_NEUROVOCAL",
    name: "Ancla de Calma Neuro-Vocal",
    code: "ARC-06-ANV",
    tagline: "Regulación autonómica que frena la taquilalia y el temblor por ansiedad",
    description:
      "Enfocado en disolver el nudo en la garganta y restaurar el flujo de aire continuo para hablar con aplomo sostenido.",
    themeColor: "#ec4899",
    glowColor: "rgba(236, 72, 153, 0.6)",
    badgeGrade: "B+",
    acousticVector: {
      wpmRange: [118, 132],
      pauseDurationSec: 1.25,
      pauseFrequencyPerMin: 12,
      pitchVariationHz: 32,
      energyStability: 0.88,
      fillerToleranceMaxPct: 1.8,
    },
    coreDimensions: {
      consistency: 16,
      clarity: 15,
      rhythm: 19,
      authority: 12,
      regulation: 15,
    },
    recommendedTrainingFocus:
      "Activación vagal mediante exhalación lenta y fonación apoyada",
    actionablePrescription:
      "Iniciar cada frase en el fondo de la exhalación para neutralizar el temblor laríngeo.",
  },

  AUTORIDAD_ANALITICA: {
    id: "AUTORIDAD_ANALITICA",
    name: "Autoridad Analítica",
    code: "ARC-07-AA",
    tagline: "Densidad de ideas y solvencia intelectual sin arrogancia",
    description:
      "Voz sobria, pausada y de tono uniforme que transmite exactitud matemática y rigurosidad técnica incuestionable.",
    themeColor: "#3b82f6",
    glowColor: "rgba(59, 130, 246, 0.6)",
    badgeGrade: "A",
    acousticVector: {
      wpmRange: [126, 140],
      pauseDurationSec: 0.95,
      pauseFrequencyPerMin: 15,
      pitchVariationHz: 30,
      energyStability: 0.83,
      fillerToleranceMaxPct: 1.0,
    },
    coreDimensions: {
      consistency: 18,
      clarity: 17,
      rhythm: 21,
      authority: 14,
      regulation: 13,
    },
    recommendedTrainingFocus:
      "Modulación de matices para evitar el aplanamiento melódico",
    actionablePrescription:
      "Resaltar con volumen y micro-pausa la palabra nuclear de cada argumento.",
  },

  RESONADOR_EMPATICO: {
    id: "RESONADOR_EMPATICO",
    name: "Resonador de Conexión Empática",
    code: "ARC-08-RCE",
    tagline: "Calidez vocal y cercanía relacional que genera apertura inmediata",
    description:
      "Timbre cálido con armónicos enriquecidos, ritmo accesible y tonalidad abierta que genera confianza instantánea.",
    themeColor: "#f97316",
    glowColor: "rgba(249, 115, 22, 0.6)",
    badgeGrade: "A",
    acousticVector: {
      wpmRange: [132, 146],
      pauseDurationSec: 0.8,
      pauseFrequencyPerMin: 14,
      pitchVariationHz: 45,
      energyStability: 0.78,
      fillerToleranceMaxPct: 1.5,
    },
    coreDimensions: {
      consistency: 17,
      clarity: 16,
      rhythm: 22,
      authority: 13,
      regulation: 14,
    },
    recommendedTrainingFocus:
      "Proyección con sonrisa fonatoria y respiración intercostal",
    actionablePrescription:
      "Suavizar los ataques vocales glóticos para invitar a la conversación colaborativa.",
  },
};

export const MIN_STRUCTURAL_ANSWERS = 4;
export const TIE_BREAK_THRESHOLD = 0.5;

export const STRUCTURAL_QUESTION_IDS = [
  "objective",
  "profession",
  "fearSymptom",
  "speakingPace",
  "fillerWords",
  "highStakesScenario",
  "impromptuAbility",
  "vocalTone",
  "audienceSize",
  "archetypeVector",
] as const;

type WeightRow = Partial<Record<DimensionKey, number>>;

export const QUESTION_WEIGHT_MATRIX: Record<string, Record<string, WeightRow>> = {
  objective: {
    liderazgo: { leadership: 30, strategy: 10, empathy: 10 },
    ventas: { strategy: 10, sales: 35, empathy: 10 },
    confianza: { leadership: 10, oratory: 25, regulation: 10, empathy: 15 },
    claridad: { strategy: 10, clarity: 35, regulation: 5 },
  },
  profession: {
    direccion: { leadership: 25, strategy: 20, empathy: 10 },
    comercial: { strategy: 5, sales: 30, empathy: 15 },
    consultoria: { strategy: 15, clarity: 25, empathy: 5 },
    creador: { oratory: 30, clarity: 10, empathy: 15 },
  },
  fearSymptom: {
    temblor: { regulation: 25, empathy: 5 },
    mente_blanco: { strategy: 5, clarity: 20, regulation: 10 },
    nudo_garganta: { regulation: 25 },
    aceleracion: { strategy: 15, sales: 5, clarity: 5, regulation: 15 },
  },
  speakingPace: {
    demasiado_rapido: { strategy: 10, sales: 5, clarity: 10, regulation: 15 },
    monotono_plano: { strategy: 5, oratory: 20, clarity: 10, empathy: 15 },
    pausas_incomodas: { leadership: 10, strategy: 10, clarity: 15, regulation: 5 },
    variable_ansioso: { leadership: 5, strategy: 10, sales: 5, regulation: 15 },
  },
  fillerWords: {
    muy_frecuente: { clarity: 20, regulation: 10 },
    ante_preguntas: { leadership: 5, strategy: 20, sales: 5, clarity: 10 },
    ocasional_rigido: { oratory: 10, clarity: 5, regulation: 10, empathy: 15 },
    quiero_pulir: { leadership: 10, strategy: 10, sales: 5, oratory: 5, clarity: 15 },
  },
  highStakesScenario: {
    juntas_directivas: { leadership: 20, strategy: 25, clarity: 5 },
    negociacion_1a1: { strategy: 10, sales: 25, empathy: 15 },
    auditorios_eventos: { leadership: 5, oratory: 30, empathy: 10 },
    videos_camaras: { sales: 5, oratory: 15, clarity: 15, empathy: 15 },
  },
  impromptuAbility: {
    bloqueo_total: { strategy: 10, clarity: 10, regulation: 20 },
    rodeos_largos: { strategy: 15, clarity: 20 },
    correcto_sin_brillo: { leadership: 15, sales: 5, oratory: 15, empathy: 10 },
    falta_precision: { strategy: 15, sales: 5, clarity: 20 },
  },
  vocalTone: {
    debil_apagada: { leadership: 5, oratory: 10, regulation: 15, empathy: 10 },
    aguda_tensa: { regulation: 20, empathy: 10 },
    aceptable_sin_peso: { leadership: 20, strategy: 10, sales: 5, empathy: 5 },
    aspiracion_grave: { leadership: 25, strategy: 10, sales: 5, oratory: 5 },
  },
  audienceSize: {
    pequeno_1_5: { leadership: 10, strategy: 10, sales: 10, empathy: 20 },
    mediano_10_50: { leadership: 15, strategy: 10, sales: 5, oratory: 10, clarity: 10, empathy: 5 },
    masivo_50_mas: { leadership: 5, oratory: 25, regulation: 5 },
    audiencias_digitales: { sales: 5, oratory: 15, clarity: 15, empathy: 15 },
  },
  // Representación equilibrada para los 8 arquetipos
  archetypeVector: {
    lider_magnetico: { leadership: 25, regulation: 5, oratory: 5 },
    comandante_estrategico: { strategy: 25, leadership: 10 },
    persuasor_estrategico: { sales: 25, strategy: 10, empathy: 5 },
    orador_apasionado: { oratory: 25, leadership: 5, empathy: 5 },
    comunicador_cristalino: { clarity: 25, strategy: 10 },
    ancla_neurovocal: { regulation: 25, clarity: 5, empathy: 5 },
    autoridad_analitica: { clarity: 20, strategy: 20 },
    resonador_empatico: { empathy: 25, leadership: 10, oratory: 5 },
  },
};

export const DIMENSION_THEORETICAL_MAX: DimensionScores = {
  leadership: 175,
  strategy: 160,
  sales: 150,
  oratory: 190,
  clarity: 190,
  regulation: 130,
  empathy: 145,
};

const DIMENSION_KEYS: DimensionKey[] = [
  "leadership",
  "strategy",
  "sales",
  "oratory",
  "clarity",
  "regulation",
  "empathy",
];

/**
 * Calcula los máximos teóricos reales a partir de QUESTION_WEIGHT_MATRIX y valida
 * que coincidan exactamente con DIMENSION_THEORETICAL_MAX.
 */
export function computeTheoreticalMaxFromMatrix(): DimensionScores {
  const computed: DimensionScores = {
    leadership: 0,
    strategy: 0,
    sales: 0,
    oratory: 0,
    clarity: 0,
    regulation: 0,
    empathy: 0,
  };

  for (const qId of STRUCTURAL_QUESTION_IDS) {
    const options = QUESTION_WEIGHT_MATRIX[qId] || {};
    for (const dim of DIMENSION_KEYS) {
      let maxOptionWeight = 0;
      for (const row of Object.values(options)) {
        const w = row[dim] ?? 0;
        if (w < 0) {
          throw new Error(`Peso negativo inválido en ${qId}.${dim}: ${w}`);
        }
        if (w > maxOptionWeight) {
          maxOptionWeight = w;
        }
      }
      computed[dim] += maxOptionWeight;
    }
  }

  return computed;
}

export function assertDimensionMaxConsistency(): void {
  const computed = computeTheoreticalMaxFromMatrix();
  for (const dim of DIMENSION_KEYS) {
    if (computed[dim] !== DIMENSION_THEORETICAL_MAX[dim]) {
      throw new Error(
        `Inconsistencia de configuración en máximo teórico de "${dim}": esperado ${computed[dim]}, configurado ${DIMENSION_THEORETICAL_MAX[dim]}`
      );
    }
  }
}

// Validar consistencia de la matriz al cargar el módulo
assertDimensionMaxConsistency();

const ARCHETYPE_WEIGHT_FORMULAS: Array<{
  archetypeId: string;
  primaryDim: DimensionKey;
  secondaryDim: DimensionKey;
  weights: Partial<Record<DimensionKey, number>>;
}> = [
  {
    archetypeId: "LIDER_MAGNETICO",
    primaryDim: "leadership",
    secondaryDim: "regulation",
    weights: { leadership: 0.7, regulation: 0.2, oratory: 0.1 },
  },
  {
    archetypeId: "COMANDANTE_ESTRATEGICO",
    primaryDim: "strategy",
    secondaryDim: "leadership",
    weights: { strategy: 0.6, leadership: 0.3, clarity: 0.1 },
  },
  {
    archetypeId: "PERSUASOR_ALTO_CIERRE",
    primaryDim: "sales",
    secondaryDim: "strategy",
    weights: { sales: 0.7, strategy: 0.2, empathy: 0.1 },
  },
  {
    archetypeId: "ORADOR_VISIONARIO",
    primaryDim: "oratory",
    secondaryDim: "leadership",
    weights: { oratory: 0.7, leadership: 0.2, empathy: 0.1 },
  },
  {
    archetypeId: "COMUNICADOR_CRISTALINO",
    primaryDim: "clarity",
    secondaryDim: "regulation",
    weights: { clarity: 0.75, regulation: 0.15, strategy: 0.1 },
  },
  {
    archetypeId: "ANCLA_NEUROVOCAL",
    primaryDim: "regulation",
    secondaryDim: "clarity",
    weights: { regulation: 0.75, clarity: 0.15, empathy: 0.1 },
  },
  {
    archetypeId: "AUTORIDAD_ANALITICA",
    primaryDim: "clarity",
    secondaryDim: "strategy",
    weights: { clarity: 0.5, strategy: 0.4, leadership: 0.1 },
  },
  {
    archetypeId: "RESONADOR_EMPATICO",
    primaryDim: "empathy",
    secondaryDim: "leadership",
    weights: { empathy: 0.6, leadership: 0.25, oratory: 0.15 },
  },
];

function extractPrimaryObstacle(
  answers: Record<string, string>
): DeclaredDiagnosticResult["primaryObstacle"] {
  const fear = answers.fearSymptom || "";
  const pace = answers.speakingPace || "";
  const fillers = answers.fillerWords || "";
  const impromptu = answers.impromptuAbility || "";
  const tone = answers.vocalTone || "";

  if (pace === "demasiado_rapido" || pace === "variable_ansioso" || fear === "aceleracion") {
    return {
      code: "RITMO_ACELERADO",
      label: "Ritmo acelerado bajo presión",
      detail: "La velocidad del habla resta peso a las ideas clave y reduce la autoridad percibida.",
    };
  }

  if (fear === "temblor" || fear === "nudo_garganta") {
    return {
      code: "TENSION_FISIOLOGICA",
      label: "Tensión fisiológica al hablar",
      detail: "Tensión laríngea o falta de apoyo respiratorio que afecta la firmeza de la voz.",
    };
  }

  if (fear === "mente_blanco" || impromptu === "bloqueo_total") {
    return {
      code: "BLOQUEO_MENTAL",
      label: "Bloqueo al responder sin preparación",
      detail: "Dificultad para ordenar ideas en tiempo real ante preguntas imprevistas.",
    };
  }

  if (fillers === "muy_frecuente" || fillers === "ante_preguntas" || impromptu === "rodeos_largos") {
    return {
      code: "MULETILLAS_Y_RODEOS",
      label: "Muletillas y rodeos estructurales",
      detail: "Ruido verbal y falta de síntesis que diluyen el impacto del mensaje.",
    };
  }

  if (pace === "monotono_plano" || tone === "debil_apagada" || tone === "aguda_tensa") {
    return {
      code: "MONOTONIA_O_BAJO_PESO",
      label: "Falta de proyección o matices",
      detail: "Tono plano o con bajo peso vocal que dificulta sostener la atención.",
    };
  }

  return {
    code: "NINGUNO_CRITICO",
    label: "Sin obstáculo crítico declarado",
    detail: "Foco en refinamiento estratégico y consistencia vocal.",
  };
}

function extractCommercialLayer(
  answers: Record<string, string>
): DeclaredDiagnosticResult["commercialPriority"] {
  const cost = answers.cost || "";
  const urgency = answers.urgency || "";

  const painMap: Record<string, PainContextCode> = {
    ventas_perdidas: "COMERCIAL",
    freno_laboral: "CRECIMIENTO",
    baja_presencia: "VISIBILIDAD",
    ansiedad_previa: "REGULACION",
  };

  const urgencyMap: Record<string, CommercialPriorityLevel> = {
    critica_inmediata: "CRITICA",
    alta_trimestre: "ALTA",
    habilidad_vida: "ESTRATEGICA",
    diagnostico_inicial: "EXPLORATORIA",
  };

  return {
    priority: urgencyMap[urgency] || "EXPLORATORIA",
    primaryPainContext: painMap[cost] || "GENERAL",
  };
}

/**
 * Evalúa el Diagnóstico 1 (Perfil Declarado) de forma independiente al audio.
 * Valida máximos dimensionales sin ocultar errores con clamp y retorna INSUFFICIENT_DATA
 * si las respuestas válidas son menores a MIN_STRUCTURAL_ANSWERS.
 */
export function evaluateDeclaredDiagnostic(
  answers: Record<string, string>
): DeclaredDiagnosticResult {
  const raw: DimensionScores = {
    leadership: 0,
    strategy: 0,
    sales: 0,
    oratory: 0,
    clarity: 0,
    regulation: 0,
    empathy: 0,
  };

  let validStructuralAnswers = 0;

  for (const qId of STRUCTURAL_QUESTION_IDS) {
    const selectedOption = answers?.[qId];
    if (!selectedOption) continue;

    const weightRow = QUESTION_WEIGHT_MATRIX[qId]?.[selectedOption];
    if (!weightRow) continue;

    validStructuralAnswers += 1;
    for (const dim of DIMENSION_KEYS) {
      raw[dim] += weightRow[dim] ?? 0;
    }
  }

  // Validación estricta de máximos dimensionales (nunca ocultar errores con clamp)
  const normalized: DimensionScores = {
    leadership: 0,
    strategy: 0,
    sales: 0,
    oratory: 0,
    clarity: 0,
    regulation: 0,
    empathy: 0,
  };

  for (const dim of DIMENSION_KEYS) {
    const maxVal = DIMENSION_THEORETICAL_MAX[dim];
    if (raw[dim] < 0 || raw[dim] > maxVal) {
      throw new Error(
        `Error de integridad dimensional: "${dim}" obtuvo ${raw[dim]}, fuera de [0, ${maxVal}]`
      );
    }
    normalized[dim] = Math.round(((raw[dim] / maxVal) * 100) * 100) / 100;
  }

  const primaryObstacle = extractPrimaryObstacle(answers || {});
  const commercialPriority = extractCommercialLayer(answers || {});
  const developmentNeeds: string[] = [];
  if (primaryObstacle.code !== "NINGUNO_CRITICO") {
    developmentNeeds.push(primaryObstacle.label);
  }
  if (normalized.regulation >= 45) {
    developmentNeeds.push("Regulación respiratoria y control bajo presión");
  }
  if (normalized.clarity >= 45) {
    developmentNeeds.push("Síntesis y estructura verbal sin muletillas");
  }

  if (validStructuralAnswers < MIN_STRUCTURAL_ANSWERS) {
    return {
      status: "INSUFFICIENT_DATA",
      validStructuralAnswers,
      declaredProfile: {
        archetype: null,
        rawDimensions: raw,
        normalizedDimensions: normalized,
        topDimensions: [],
        archetypeScores: [],
      },
      primaryObstacle,
      developmentNeeds,
      commercialPriority,
    };
  }

  const archetypeScores: ArchetypeScoreEntry[] = ARCHETYPE_WEIGHT_FORMULAS.map((cfg) => {
    const archetype = VOICE_ARCHETYPES[cfg.archetypeId];
    let score = 0;
    for (const [dim, weight] of Object.entries(cfg.weights)) {
      score += normalized[dim as DimensionKey] * (weight ?? 0);
    }
    const roundedScore = Math.round(score * 100) / 100;
    return {
      archetypeId: archetype.id,
      code: archetype.code,
      name: archetype.name,
      score: roundedScore,
      primaryDimensionScore: normalized[cfg.primaryDim],
      secondaryDimensionScore: normalized[cfg.secondaryDim],
    };
  });

  // Ordenamiento determinista con diferencia mínima de 0.5 pts y desempate neutral
  archetypeScores.sort((a, b) => {
    const diff = b.score - a.score;
    if (Math.abs(diff) >= TIE_BREAK_THRESHOLD) {
      return diff;
    }
    if (b.primaryDimensionScore !== a.primaryDimensionScore) {
      return b.primaryDimensionScore - a.primaryDimensionScore;
    }
    if (b.secondaryDimensionScore !== a.secondaryDimensionScore) {
      return b.secondaryDimensionScore - a.secondaryDimensionScore;
    }
    return a.code.localeCompare(b.code);
  });

  const winner = VOICE_ARCHETYPES[archetypeScores[0].archetypeId];
  const topDimensions = [...DIMENSION_KEYS].sort(
    (a, b) => normalized[b] - normalized[a]
  ).slice(0, 2);

  return {
    status: "COMPLETE",
    validStructuralAnswers,
    declaredProfile: {
      archetype: winner,
      rawDimensions: raw,
      normalizedDimensions: normalized,
      topDimensions,
      archetypeScores,
    },
    primaryObstacle,
    developmentNeeds,
    commercialPriority,
  };
}

/**
 * Wrapper compatible para obtener el arquetipo declarado a partir de las respuestas.
 * Retorna null cuando el diagnóstico es INSUFFICIENT_DATA.
 */
export function calculateVoiceArchetype(
  answers: Record<string, string>
): VoiceArchetype | null {
  return evaluateDeclaredDiagnostic(answers).declaredProfile.archetype;
}

/**
 * Cálculo de Distancia Bioacústica Real
 * Mide la distancia euclidiana porcentual entre las métricas reales de 15s y el arquetipo.
 */
export function calculateAcousticDistance(
  archetype: VoiceArchetype,
  measuredMetrics: {
    wordsPerMinute: number;
    avgPauseDuration: number;
    pitchVariation: number | null;
    energyStability: number | null;
    fillerCount?: number;
  }
): {
  distancePercent: number;
  matchScore: number;
  wpmDelta: number;
  pauseDelta: number;
  pitchDelta: number;
  energyDelta: number;
  bottleneckDimension: string;
} {
  const target = archetype.acousticVector;
  const hasWpm = Number.isFinite(measuredMetrics.wordsPerMinute) && measuredMetrics.wordsPerMinute > 0;

  const midWpm = (target.wpmRange[0] + target.wpmRange[1]) / 2;
  const wpmDelta = hasWpm ? Math.abs(measuredMetrics.wordsPerMinute - midWpm) : 0;
  const wpmScore = hasWpm ? Math.max(0, 100 - (wpmDelta / 35) * 100) : 0;

  const pauseDelta = Math.abs(measuredMetrics.avgPauseDuration - target.pauseDurationSec);
  const pauseScore = Math.max(0, 100 - (pauseDelta / 0.8) * 100);

  const pitchVar = measuredMetrics.pitchVariation ?? target.pitchVariationHz * 0.7;
  const pitchDelta = Math.abs(pitchVar - target.pitchVariationHz);
  const pitchScore = Math.max(0, 100 - (pitchDelta / 30) * 100);

  const energyStab = measuredMetrics.energyStability ?? 0.7;
  const energyDelta = Math.max(0, target.energyStability - energyStab);
  const energyScore = Math.max(0, 100 - energyDelta * 200);

  // Normalizar pesos al rango 0-100 cuando no hay WPM disponible
  const matchScore = hasWpm
    ? Math.round(wpmScore * 0.3 + pauseScore * 0.3 + pitchScore * 0.2 + energyScore * 0.2)
    : Math.round((pauseScore * 0.3 + pitchScore * 0.2 + energyScore * 0.2) / 0.7);

  const distancePercent = Math.max(5, 100 - matchScore);

  const scores = [
    ...(hasWpm ? [{ dim: "Ritmo y Tempo (WPM)", score: wpmScore }] : []),
    { dim: "Duración de Pausas", score: pauseScore },
    { dim: "Modulación Tonal (Pitch)", score: pitchScore },
    { dim: "Estabilidad de Energía (RMS)", score: energyScore },
  ];
  scores.sort((a, b) => a.score - b.score);

  return {
    distancePercent,
    matchScore,
    wpmDelta: Math.round(wpmDelta),
    pauseDelta: Math.round(pauseDelta * 100) / 100,
    pitchDelta: Math.round(pitchDelta),
    energyDelta: Math.round(energyDelta * 100) / 100,
    bottleneckDimension: scores[0].dim,
  };
}

/**
 * Diagnóstico 2 (Perfil Vocal Observado):
 * Evalúa los 8 arquetipos exclusivamente a partir de las métricas acústicas reales de 15s,
 * sin recibir ni aplicar bonificaciones del perfil declarado.
 */
export function determineArchetypeFromVoice(measuredMetrics: {
  wordsPerMinute: number;
  avgPauseDuration: number;
  pitchVariation: number | null;
  energyStability: number | null;
  fillerCount?: number;
}): ObservedVoiceProfileResult {
  const candidates = Object.values(VOICE_ARCHETYPES).map((archetype) => {
    const comparison = calculateAcousticDistance(archetype, measuredMetrics);
    return {
      archetype,
      comparison,
    };
  });

  candidates.sort((a, b) => {
    if (b.comparison.matchScore !== a.comparison.matchScore) {
      return b.comparison.matchScore - a.comparison.matchScore;
    }
    return a.archetype.code.localeCompare(b.archetype.code);
  });

  const best = candidates[0];

  return {
    archetype: best.archetype,
    comparison: best.comparison,
    allScores: candidates.map((c) => ({
      archetypeId: c.archetype.id,
      code: c.archetype.code,
      name: c.archetype.name,
      matchScore: c.comparison.matchScore,
    })),
  };
}

/**
 * Diagnóstico Integrado: compara el Perfil Declarado y el Perfil Vocal Observado
 * manteniendo ambos resultados independientes sin sobrescribirse.
 */
export function buildIntegratedDiagnostic({
  answers,
  measuredMetrics,
}: {
  answers: Record<string, string>;
  measuredMetrics: {
    wordsPerMinute: number;
    avgPauseDuration: number;
    pitchVariation: number | null;
    energyStability: number | null;
    fillerCount?: number;
  };
}): IntegratedDiagnosticResult {
  const declaredDiagnostic = evaluateDeclaredDiagnostic(answers);
  const observedVoiceProfile = determineArchetypeFromVoice(measuredMetrics);

  const declaredArchetype = declaredDiagnostic.declaredProfile.archetype;
  const aligned = declaredArchetype
    ? declaredArchetype.id === observedVoiceProfile.archetype.id
    : null;

  let integrationSummary = "";
  if (declaredDiagnostic.status === "INSUFFICIENT_DATA" || !declaredArchetype) {
    integrationSummary = `Tu grabación de 15 segundos proyecta el perfil observado "${observedVoiceProfile.archetype.name}". Completa al menos ${MIN_STRUCTURAL_ANSWERS} preguntas del cuestionario para contrastarlo con tu perfil declarado.`;
  } else if (aligned) {
    integrationSummary = `Coincidencia directa: tanto tu perfil declarado como tu grabación de 15 segundos convergen en "${observedVoiceProfile.archetype.name}".`;
  } else {
    integrationSummary = `Tu perfil declarado apunta a "${declaredArchetype.name}", mientras que tu voz actual proyecta "${observedVoiceProfile.archetype.name}". El entrenamiento trabajará esta brecha manteniendo tu foco en "${declaredDiagnostic.primaryObstacle.label}".`;
  }

  return {
    declaredDiagnostic,
    observedVoiceProfile,
    aligned,
    integrationSummary,
  };
}

export interface FirstPracticeGuide {
  trainingFocusLabel: string;
  title: string;
  context: string;
  steps: string[];
  examplePhrase: string;
}

export interface RecommendedProgram {
  id: string;
  title: string;
  priceLabel: string;
  href: string;
  problemSolved: string;
  outcome: string;
}

export const ARCHETYPE_FIRST_PRACTICES: Record<string, FirstPracticeGuide> = {
  LIDER_MAGNETICO: {
    trainingFocusLabel: "Presencia y autoridad vocal",
    title: "Pausa de autoridad y frase directa",
    context: "Antes de responder una pregunta importante en una reunión:",
    steps: [
      "Haz una pausa de dos segundos.",
      "Comienza con una frase directa.",
      "Expón una idea por vez.",
      "Termina sin añadir explicaciones innecesarias.",
    ],
    examplePhrase: "«Mi recomendación es avanzar con esta alternativa por tres razones».",
  },
  COMANDANTE_ESTRATEGICO: {
    trainingFocusLabel: "Firmeza ejecutiva y economía verbal",
    title: "Cierre quirúrgico en escenarios de decisión",
    context: "Cuando te pidan postura ante un problema o cifra crítica:",
    steps: [
      "Sostén un segundo de silencio antes de hablar.",
      "Abre con la conclusión ejecutiva en una sola oración.",
      "Respalda con dos datos concretos como máximo.",
      "Cierra con tono descendente y sin conectores dubitativos.",
    ],
    examplePhrase: "«La prioridad esta semana es proteger el margen; estas son las dos acciones».",
  },
  PERSUASOR_ALTO_CIERRE: {
    trainingFocusLabel: "Convicción comercial y manejo de objeciones",
    title: "Inflexión descendente en propuestas y precios",
    context: "Al presentar una oferta o responder una objeción de un cliente:",
    steps: [
      "Enuncia el valor antes de mencionar la inversión.",
      "Baja levemente la entonación al final de la cifra (evita el tono de pregunta).",
      "Haz una pausa limpia de dos segundos después de proponer.",
      "Permite que el cliente procese sin llenar el silencio.",
    ],
    examplePhrase: "«La inversión completa es de X y empezamos a implementarlo esta semana».",
  },
  ORADOR_VISIONARIO: {
    trainingFocusLabel: "Energía, proyección y expresividad",
    title: "Contraste rítmico en aperturas y transiciones",
    context: "Al iniciar una presentación frente a un grupo o cámara:",
    steps: [
      "Inhala profundo antes de la primera palabra.",
      "Di la primera frase a velocidad moderada y con voz proyectada.",
      "Marca una pausa breve antes de cambiar de bloque o idea.",
      "Varía el volumen entre el contexto y la idea principal.",
    ],
    examplePhrase: "«Hoy no vamos a hablar de más trabajo; vamos a cambiar cómo decidimos».",
  },
  COMUNICADOR_CRISTALINO: {
    trainingFocusLabel: "Claridad, dicción y estructura",
    title: "Reemplazo de muletillas por silencio limpio",
    context: "Cuando necesites pensar la siguiente frase mientras explicas:",
    steps: [
      "Detecta el impulso de decir «ehhh», «este» u «o sea».",
      "Cierra los labios medio segundo y toma aire por la nariz.",
      "Articula con claridad las consonantes al retomar.",
      "Usa frases cortas de sujeto, verbo y predicado.",
    ],
    examplePhrase: "«El punto central es este. [Pausa 0.5s] Veamos cómo aplicarlo hoy».",
  },
  ANCLA_NEUROVOCAL: {
    trainingFocusLabel: "Regulación y fluidez al hablar",
    title: "Exhalación de anclaje antes de intervenir",
    context: "Justo antes de que llegue tu turno de hablar bajo tensión:",
    steps: [
      "Exhala lento por la boca durante cuatro segundos para soltar el cuello.",
      "Inhala sin levantar los hombros.",
      "Apoya la primera palabra sobre el aire que sale, sin forzar volumen.",
      "Habla un 15% más lento en los primeros diez segundos.",
    ],
    examplePhrase: "«Sobre este punto, quiero aportar una observación concreta».",
  },
  AUTORIDAD_ANALITICA: {
    trainingFocusLabel: "Jerarquía de ideas y credibilidad",
    title: "Titular primero, evidencia después",
    context: "Al explicar un análisis técnico o complejo a personas que deciden:",
    steps: [
      "Resume en diez segundos qué significa el análisis.",
      "Haz una micro-pausa antes de pasar al detalle.",
      "Enfatiza con volumen firme la palabra clave de cada argumento.",
      "Cierra conectando el dato con la decisión práctica.",
    ],
    examplePhrase: "«El diagnóstico muestra un cuello de botella claro; aquí están los dos datos que lo prueban».",
  },
  RESONADOR_EMPATICO: {
    trainingFocusLabel: "Calidez, conexión y límites asertivos",
    title: "Apertura cálida con postura firme",
    context: "En una conversación 1 a 1 o reunión de equipo delicada:",
    steps: [
      "Inicia con un tono cercano y ritmo sereno.",
      "Valida brevemente el punto de la otra persona sin ceder tu postura.",
      "Haz una pausa de un segundo antes de expresar tu criterio.",
      "Sostén tu límite con voz estable y amable.",
    ],
    examplePhrase: "«Entiendo tu preocupación por los tiempos; aun así, necesitamos mantener este estándar».",
  },
};

export const BOTTLENECK_FIRST_PRACTICES: Record<string, FirstPracticeGuide> = {
  "Estabilidad de Energía (RMS)": {
    trainingFocusLabel: "Control de emisión y estabilidad de intensidad",
    title: "Sostén de intensidad y flujo de aire continuo",
    context: "Cuando el volumen oscila o pierde fuerza al cerrar las frases:",
    steps: [
      "Toma aire profundamente y exhala con un sonido «SSSS» continuo durante 20 segundos manteniendo la misma intensidad.",
      "Apoya la emisión desde el abdomen para evitar que la voz caiga en las últimas palabras.",
      "Lee una frase larga en un solo respiro asegurando igual firmeza al inicio y al cierre.",
      "Enlaza ideas sin perder continuidad ni apretar la garganta.",
    ],
    examplePhrase: "«La decisión está tomada y vamos a ejecutarla hoy con precisión» (sosteniendo firme la palabra «precisión»).",
  },
  "Duración de Pausas": {
    trainingFocusLabel: "Respiración, pausas funcionales y continuidad argumental",
    title: "Pausas funcionales de 0.5 a 1.0 segundo entre ideas",
    context: "Al cerrar cada argumento antes de pasar al siguiente bloque:",
    steps: [
      "Detente entre 0.5 y 1.0 segundo al terminar una afirmación clave.",
      "Aprovecha la pausa para tomar aire de forma silenciosa por la nariz.",
      "Evita silencios prolongados mayores a 2 segundos que corten el hilo del argumento.",
      "Retoma la siguiente idea con ataque vocal limpio y firme.",
    ],
    examplePhrase: "«Este es el problema central. [Pausa 0.7s] Y esta es la solución que vamos a aplicar.»",
  },
  "Modulación Tonal (Pitch)": {
    trainingFocusLabel: "Variación tonal, énfasis y expresividad",
    title: "Contraste melódico y cierre tonal descendente",
    context: "Para evitar un tono uniforme y proyectar convicción al cerrar ideas:",
    steps: [
      "Marca con ligera elevación tonal las palabras que introducen una pregunta o contraste.",
      "Desciende el tono en las dos últimas sílabas de cada afirmación importante.",
      "Evita terminar afirmaciones con inflexión ascendente tipo pregunta.",
      "Alterna frases breves de impacto con explicaciones de tono medio.",
    ],
    examplePhrase: "«¿Cuál es el costo de esperar? [sube] Perder la ventaja que ya construimos [baja firme].»",
  },
};

export function resolveFirstPractice({
  bottleneckDimension,
  observedArchetypeId,
}: {
  bottleneckDimension?: string | null;
  observedArchetypeId: string;
}): FirstPracticeGuide {
  if (bottleneckDimension && BOTTLENECK_FIRST_PRACTICES[bottleneckDimension]) {
    return BOTTLENECK_FIRST_PRACTICES[bottleneckDimension];
  }
  return ARCHETYPE_FIRST_PRACTICES[observedArchetypeId] || ARCHETYPE_FIRST_PRACTICES.LIDER_MAGNETICO;
}

export function recommendProgramForProfile({
  observedArchetypeId: _observedArchetypeId,
  declaredArchetypeId: _declaredArchetypeId,
  obstacleCode: _obstacleCode,
  painContext: _painContext,
}: {
  observedArchetypeId: string;
  declaredArchetypeId?: string | null;
  obstacleCode?: PrimaryObstacleCode;
  painContext?: PainContextCode;
}): RecommendedProgram {
  return {
    id: "sin-miedo-a-hablar",
    title: "Sin Miedo a Hablar",
    priceLabel: "29 USD",
    href: "/sin_miedo_a_hablar",
    problemSolved:
      "Trabaja la raíz del miedo escénico, el control de los nervios mediante la respiración y la proyección de una voz firme sin máscaras.",
    outcome:
      "Dejar de bloquearte o callarte lo que sabes y expresarte con seguridad, claridad y presencia.",
  };
}

