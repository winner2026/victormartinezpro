import assert from "node:assert/strict";
import {
  VOICE_ARCHETYPES,
  DIMENSION_THEORETICAL_MAX,
  QUESTION_WEIGHT_MATRIX,
  MIN_STRUCTURAL_ANSWERS,
  computeTheoreticalMaxFromMatrix,
  assertDimensionMaxConsistency,
  evaluateDeclaredDiagnostic,
  calculateVoiceArchetype,
  determineArchetypeFromVoice,
  buildIntegratedDiagnostic,
} from "../src/domain/archetype/ArchetypeEngine";

interface TestCase {
  name: string;
  run: () => void;
}

const tests: TestCase[] = [
  // 1-8. Alcanzabilidad de los 8 arquetipos
  {
    name: "1. Alcanzabilidad 1/8: LIDER_MAGNETICO",
    run: () => {
      const res = evaluateDeclaredDiagnostic({
        objective: "liderazgo",
        profession: "direccion",
        cost: "freno_laboral",
        fearSymptom: "aceleracion",
        speakingPace: "pausas_incomodas",
        fillerWords: "quiero_pulir",
        highStakesScenario: "juntas_directivas",
        impromptuAbility: "correcto_sin_brillo",
        vocalTone: "aspiracion_grave",
        audienceSize: "mediano_10_50",
        urgency: "alta_trimestre",
        archetypeVector: "lider_magnetico",
      });
      assert.equal(res.status, "COMPLETE");
      assert.equal(res.declaredProfile.archetype?.id, "LIDER_MAGNETICO");
    },
  },
  {
    name: "2. Alcanzabilidad 2/8: COMANDANTE_ESTRATEGICO",
    run: () => {
      const res = evaluateDeclaredDiagnostic({
        objective: "liderazgo",
        profession: "direccion",
        fearSymptom: "aceleracion",
        speakingPace: "demasiado_rapido",
        fillerWords: "ante_preguntas",
        highStakesScenario: "juntas_directivas",
        impromptuAbility: "falta_precision",
        vocalTone: "aceptable_sin_peso",
        audienceSize: "pequeno_1_5",
        archetypeVector: "comandante_estrategico",
      });
      assert.equal(res.status, "COMPLETE");
      assert.equal(res.declaredProfile.archetype?.id, "COMANDANTE_ESTRATEGICO");
    },
  },
  {
    name: "3. Alcanzabilidad 3/8: PERSUASOR_ALTO_CIERRE",
    run: () => {
      const res = evaluateDeclaredDiagnostic({
        objective: "ventas",
        profession: "comercial",
        cost: "ventas_perdidas",
        fearSymptom: "aceleracion",
        speakingPace: "demasiado_rapido",
        fillerWords: "ante_preguntas",
        highStakesScenario: "negociacion_1a1",
        impromptuAbility: "falta_precision",
        vocalTone: "aceptable_sin_peso",
        audienceSize: "pequeno_1_5",
        archetypeVector: "persuasor_estrategico",
      });
      assert.equal(res.status, "COMPLETE");
      assert.equal(res.declaredProfile.archetype?.id, "PERSUASOR_ALTO_CIERRE");
    },
  },
  {
    name: "4. Alcanzabilidad 4/8: ORADOR_VISIONARIO",
    run: () => {
      const res = evaluateDeclaredDiagnostic({
        objective: "confianza",
        profession: "creador",
        speakingPace: "monotono_plano",
        fillerWords: "ocasional_rigido",
        highStakesScenario: "auditorios_eventos",
        impromptuAbility: "correcto_sin_brillo",
        vocalTone: "debil_apagada",
        audienceSize: "masivo_50_mas",
        archetypeVector: "orador_apasionado",
      });
      assert.equal(res.status, "COMPLETE");
      assert.equal(res.declaredProfile.archetype?.id, "ORADOR_VISIONARIO");
    },
  },
  {
    name: "5. Alcanzabilidad 5/8: COMUNICADOR_CRISTALINO",
    run: () => {
      const res = evaluateDeclaredDiagnostic({
        objective: "claridad",
        profession: "consultoria",
        fearSymptom: "mente_blanco",
        speakingPace: "pausas_incomodas",
        fillerWords: "muy_frecuente",
        highStakesScenario: "videos_camaras",
        impromptuAbility: "rodeos_largos",
        vocalTone: "aceptable_sin_peso",
        audienceSize: "audiencias_digitales",
        archetypeVector: "comunicador_cristalino",
      });
      assert.equal(res.status, "COMPLETE");
      assert.equal(res.declaredProfile.archetype?.id, "COMUNICADOR_CRISTALINO");
    },
  },
  {
    name: "6. Alcanzabilidad 6/8: ANCLA_NEUROVOCAL (por puntaje, sin veto)",
    run: () => {
      const res = evaluateDeclaredDiagnostic({
        objective: "confianza",
        profession: "consultoria",
        cost: "ansiedad_previa",
        fearSymptom: "temblor",
        speakingPace: "variable_ansioso",
        fillerWords: "muy_frecuente",
        impromptuAbility: "bloqueo_total",
        vocalTone: "aguda_tensa",
        audienceSize: "masivo_50_mas",
        archetypeVector: "ancla_neurovocal",
      });
      assert.equal(res.status, "COMPLETE");
      assert.equal(res.declaredProfile.archetype?.id, "ANCLA_NEUROVOCAL");
    },
  },
  {
    name: "7. Alcanzabilidad 7/8: AUTORIDAD_ANALITICA",
    run: () => {
      const res = evaluateDeclaredDiagnostic({
        objective: "claridad",
        profession: "consultoria",
        fearSymptom: "aceleracion",
        speakingPace: "pausas_incomodas",
        fillerWords: "ante_preguntas",
        highStakesScenario: "juntas_directivas",
        impromptuAbility: "falta_precision",
        vocalTone: "aceptable_sin_peso",
        audienceSize: "mediano_10_50",
        archetypeVector: "autoridad_analitica",
      });
      assert.equal(res.status, "COMPLETE");
      assert.equal(res.declaredProfile.archetype?.id, "AUTORIDAD_ANALITICA");
    },
  },
  {
    name: "8. Alcanzabilidad 8/8: RESONADOR_EMPATICO",
    run: () => {
      const res = evaluateDeclaredDiagnostic({
        objective: "confianza",
        profession: "comercial",
        cost: "baja_presencia",
        speakingPace: "monotono_plano",
        fillerWords: "ocasional_rigido",
        highStakesScenario: "negociacion_1a1",
        impromptuAbility: "correcto_sin_brillo",
        vocalTone: "debil_apagada",
        audienceSize: "pequeno_1_5",
        archetypeVector: "resonador_empatico",
      });
      assert.equal(res.status, "COMPLETE");
      assert.equal(res.declaredProfile.archetype?.id, "RESONADOR_EMPATICO");
    },
  },

  // 9. Anti-veto
  {
    name: "9. Anti-veto: Director comercial con temblor y monotonía no cae automáticamente en ANCLA_NEUROVOCAL",
    run: () => {
      const res = evaluateDeclaredDiagnostic({
        objective: "liderazgo",
        profession: "comercial",
        fearSymptom: "temblor",
        speakingPace: "monotono_plano",
        fillerWords: "ante_preguntas",
        highStakesScenario: "juntas_directivas",
        impromptuAbility: "correcto_sin_brillo",
        vocalTone: "aceptable_sin_peso",
        audienceSize: "mediano_10_50",
        archetypeVector: "lider_magnetico",
      });
      assert.equal(res.status, "COMPLETE");
      assert.notEqual(res.declaredProfile.archetype?.id, "ANCLA_NEUROVOCAL");
      assert.equal(res.primaryObstacle.code, "TENSION_FISIOLOGICA");
    },
  },

  // 10. Independencia comercial
  {
    name: "10. Independencia comercial: cost y urgency nunca cambian el arquetipo ni las dimensiones",
    run: () => {
      const base = {
        objective: "ventas",
        profession: "comercial",
        fearSymptom: "aceleracion",
        speakingPace: "demasiado_rapido",
        fillerWords: "ante_preguntas",
        highStakesScenario: "negociacion_1a1",
        impromptuAbility: "falta_precision",
        vocalTone: "aceptable_sin_peso",
        audienceSize: "pequeno_1_5",
        archetypeVector: "persuasor_estrategico",
      };

      const a = evaluateDeclaredDiagnostic({
        ...base,
        cost: "ventas_perdidas",
        urgency: "critica_inmediata",
      });
      const b = evaluateDeclaredDiagnostic({
        ...base,
        cost: "ansiedad_previa",
        urgency: "diagnostico_inicial",
      });

      assert.equal(a.declaredProfile.archetype?.id, b.declaredProfile.archetype?.id);
      assert.deepEqual(a.declaredProfile.rawDimensions, b.declaredProfile.rawDimensions);
      assert.deepEqual(a.declaredProfile.normalizedDimensions, b.declaredProfile.normalizedDimensions);
      assert.equal(a.commercialPriority.priority, "CRITICA");
      assert.equal(a.commercialPriority.primaryPainContext, "COMERCIAL");
      assert.equal(b.commercialPriority.priority, "EXPLORATORIA");
      assert.equal(b.commercialPriority.primaryPainContext, "REGULACION");
    },
  },

  // 11. Normalización 0-100 y máximos teóricos
  {
    name: "11. Normalización 0-100 y consistencia exacta de máximos dimensionales",
    run: () => {
      assertDimensionMaxConsistency();
      const computed = computeTheoreticalMaxFromMatrix();
      assert.deepEqual(computed, DIMENSION_THEORETICAL_MAX);

      const res = evaluateDeclaredDiagnostic({
        objective: "liderazgo",
        profession: "direccion",
        speakingPace: "pausas_incomodas",
        fillerWords: "quiero_pulir",
        highStakesScenario: "juntas_directivas",
        impromptuAbility: "correcto_sin_brillo",
        vocalTone: "aspiracion_grave",
        audienceSize: "mediano_10_50",
        archetypeVector: "lider_magnetico",
      });

      for (const val of Object.values(res.declaredProfile.normalizedDimensions)) {
        assert.ok(val >= 0 && val <= 100, `Valor normalizado fuera de rango: ${val}`);
      }
      assert.equal(res.declaredProfile.normalizedDimensions.leadership, 100);
    },
  },

  // 12. Desempate determinista
  {
    name: "12. Desempate determinista con diferencia < 0.5 pts sin sesgo",
    run: () => {
      const answers = {
        objective: "liderazgo",
        profession: "consultoria",
        fearSymptom: "mente_blanco",
        speakingPace: "pausas_incomodas",
        fillerWords: "quiero_pulir",
        highStakesScenario: "juntas_directivas",
        impromptuAbility: "falta_precision",
        vocalTone: "aceptable_sin_peso",
        audienceSize: "mediano_10_50",
        archetypeVector: "autoridad_analitica",
      };
      const first = evaluateDeclaredDiagnostic(answers);
      const second = evaluateDeclaredDiagnostic(answers);
      assert.equal(first.declaredProfile.archetype?.id, second.declaredProfile.archetype?.id);
      assert.deepEqual(first.declaredProfile.archetypeScores, second.declaredProfile.archetypeScores);
    },
  },

  // 13. Robustez ante respuestas incompletas/inválidas
  {
    name: "13. Robustez: entradas vacías, parciales (<4) o inválidas devuelven INSUFFICIENT_DATA",
    run: () => {
      const empty = evaluateDeclaredDiagnostic({});
      assert.equal(empty.status, "INSUFFICIENT_DATA");
      assert.equal(empty.declaredProfile.archetype, null);
      assert.equal(calculateVoiceArchetype({}), null);

      const partial = evaluateDeclaredDiagnostic({
        objective: "liderazgo",
        profession: "direccion",
        vocalTone: "aspiracion_grave",
      });
      assert.equal(partial.validStructuralAnswers, 3);
      assert.ok(partial.validStructuralAnswers < MIN_STRUCTURAL_ANSWERS);
      assert.equal(partial.status, "INSUFFICIENT_DATA");
      assert.equal(partial.declaredProfile.archetype, null);

      const invalid = evaluateDeclaredDiagnostic({
        objective: "opcion_inexistente",
        profession: "rol_falso",
        cost: "ventas_perdidas",
        urgency: "critica_inmediata",
      });
      assert.equal(invalid.status, "INSUFFICIENT_DATA");
      assert.equal(invalid.declaredProfile.archetype, null);
    },
  },

  // 14. Separación Declarado vs Observado
  {
    name: "14. Independencia total: determineArchetypeFromVoice no cambia según el perfil declarado",
    run: () => {
      const sampleMetrics = {
        wordsPerMinute: 144,
        avgPauseDuration: 0.85,
        pitchVariation: 47,
        energyStability: 0.77,
      };

      const obsDirect = determineArchetypeFromVoice(sampleMetrics);

      const integratedA = buildIntegratedDiagnostic({
        answers: {
          objective: "liderazgo",
          profession: "direccion",
          highStakesScenario: "juntas_directivas",
          archetypeVector: "lider_magnetico",
        },
        measuredMetrics: sampleMetrics,
      });

      const integratedB = buildIntegratedDiagnostic({
        answers: {
          objective: "claridad",
          profession: "consultoria",
          highStakesScenario: "videos_camaras",
          archetypeVector: "comunicador_cristalino",
        },
        measuredMetrics: sampleMetrics,
      });

      assert.equal(integratedA.observedVoiceProfile.archetype.id, obsDirect.archetype.id);
      assert.equal(integratedB.observedVoiceProfile.archetype.id, obsDirect.archetype.id);
      assert.equal(integratedA.observedVoiceProfile.comparison.matchScore, integratedB.observedVoiceProfile.comparison.matchScore);
      assert.notEqual(
        integratedA.declaredDiagnostic.declaredProfile.archetype?.id,
        integratedB.declaredDiagnostic.declaredProfile.archetype?.id
      );
    },
  },

  // 15. Control adicional 1: Representación equilibrada en archetypeVector
  {
    name: "15. Control 1: archetypeVector representa equilibradamente los 8 arquetipos",
    run: () => {
      const vectorOptions = Object.keys(QUESTION_WEIGHT_MATRIX.archetypeVector);
      assert.equal(vectorOptions.length, Object.keys(VOICE_ARCHETYPES).length);
      assert.equal(vectorOptions.length, 8);
    },
  },

  // 16. Control adicional 2: Todos los 8 arquetipos son observables desde voz
  {
    name: "16. Control 2: Diagnóstico integrado conserva ambos perfiles sin sobrescribir",
    run: () => {
      const integrated = buildIntegratedDiagnostic({
        answers: {
          objective: "liderazgo",
          profession: "direccion",
          highStakesScenario: "juntas_directivas",
          archetypeVector: "lider_magnetico",
        },
        measuredMetrics: {
          wordsPerMinute: 155,
          avgPauseDuration: 1.05,
          pitchVariation: 64,
          energyStability: 0.74,
        },
      });
      assert.equal(integrated.declaredDiagnostic.declaredProfile.archetype?.id, "LIDER_MAGNETICO");
      assert.equal(integrated.observedVoiceProfile.archetype.id, "ORADOR_VISIONARIO");
      assert.equal(integrated.aligned, false);
    },
  },

  // 17. Control adicional 3: Verificación estricta de máximos dimensionales
  {
    name: "17. Control 3: Todos los máximos dimensionales son >= suma máxima posible y consistentes",
    run: () => {
      const computed = computeTheoreticalMaxFromMatrix();
      for (const [dim, maxVal] of Object.entries(DIMENSION_THEORETICAL_MAX)) {
        assert.equal(
          computed[dim as keyof typeof computed],
          maxVal,
          `Máximo teórico de ${dim} no coincide con la matriz`
        );
      }
      assert.doesNotThrow(() => assertDimensionMaxConsistency());
    },
  },
];

let passed = 0;
let failed = 0;

for (const tc of tests) {
  try {
    tc.run();
    console.log(`PASS: ${tc.name}`);
    passed += 1;
  } catch (err) {
    console.error(`FAIL: ${tc.name}`);
    console.error(err);
    failed += 1;
  }
}

console.log(`\nResumen: ${passed}/${tests.length} pruebas aprobadas, ${failed} fallidas.`);
if (failed > 0) {
  process.exit(1);
}
