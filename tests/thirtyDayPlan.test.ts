import assert from "node:assert/strict";
import { VOICE_EXERCISES } from "../src/domain/training/VoiceExercises";
import { buildThirtyDayPlan } from "../src/domain/training/ThirtyDayPlanEngine";
import { generateThirtyDayPlan } from "../src/application/training/GenerateThirtyDayPlan";
import { updateDailyProgress } from "../src/application/training/UpdateDailyProgress";
import { evaluateTrainingProgress } from "../src/application/training/EvaluateTrainingProgress";

interface MemCoachingRecord {
  id: string;
  sessionId: string;
  payload: Record<string, any>;
  createdAt: Date;
}

interface MemVoiceSession {
  id: string;
  userId: string;
  wordsPerMinute: number;
  avgPauseDuration: number;
  pitchVariation: number | null;
  energyStability: number | null;
  fillerCount: number;
  authorityScore: number;
  createdAt: Date;
}

interface MemFunnelEvent {
  id: string;
  userId: string | null;
  eventName: string;
  metadata: Record<string, any>;
  createdAt: Date;
}

function createInMemoryPrisma() {
  const coachingRecords: MemCoachingRecord[] = [];
  const voiceSessions: MemVoiceSession[] = [];
  const funnelEvents: MemFunnelEvent[] = [];
  const productEntitlements: Array<{
    userId: string;
    productId: string;
    status: string;
  }> = [];

  const matchesPath = (obj: any, path: string[], cond: any) => {
    let cur = obj;
    for (const p of path) cur = cur?.[p];
    if (cond && typeof cond === "object" && "equals" in cond) {
      return cur === cond.equals;
    }
    if (cond && typeof cond === "object" && "not" in cond) {
      return cur !== undefined && cur !== null;
    }
    return true;
  };

  const client: any = {
    coachingRecord: {
      findFirst: async ({ where, orderBy }: any) => {
        const list = coachingRecords.filter((r) => {
          if (where?.AND) {
            return where.AND.every((c: any) =>
              c.payload ? matchesPath(r.payload, c.payload.path, c.payload) : true
            );
          }
          return true;
        });
        list.sort((a, b) =>
          orderBy?.createdAt === "desc"
            ? b.createdAt.getTime() - a.createdAt.getTime()
            : a.createdAt.getTime() - b.createdAt.getTime()
        );
        return list[0] || null;
      },
      create: async ({ data }: any) => {
        const rec: MemCoachingRecord = {
          id: `cr_${coachingRecords.length + 1}`,
          sessionId: data.sessionId,
          payload: data.payload,
          createdAt: new Date(Date.now() + coachingRecords.length * 10),
        };
        coachingRecords.push(rec);
        return rec;
      },
    },
    voiceSession: {
      findMany: async ({ where }: any) => {
        return voiceSessions
          .filter((s) => s.userId === where?.userId)
          .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
      },
    },
    funnelEvent: {
      findMany: async ({ where }: any) => {
        return funnelEvents
          .filter((e) => {
            if (where?.userId && e.userId !== where.userId) return false;
            if (where?.eventName?.in && !where.eventName.in.includes(e.eventName)) {
              return false;
            }
            if (typeof where?.eventName === "string" && e.eventName !== where.eventName) {
              return false;
            }
            return true;
          })
          .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
      },
      create: async ({ data }: any) => {
        const ev: MemFunnelEvent = {
          id: `fe_${funnelEvents.length + 1}`,
          userId: data.userId || null,
          eventName: data.eventName,
          metadata: data.metadata || {},
          createdAt: new Date(Date.now() + funnelEvents.length * 10),
        };
        funnelEvents.push(ev);
        return ev;
      },
    },
    productEntitlement: {
      findMany: async ({ where }: any) => {
        return productEntitlements.filter(
          (e) =>
            (!where?.userId || e.userId === where.userId) &&
            (!where?.status || e.status === where.status)
        );
      },
      create: async ({ data }: any) => {
        productEntitlements.push({
          userId: data.userId,
          productId: data.productId,
          status: data.status || "ACTIVE",
        });
        return data;
      },
    },
    $transaction: async (fn: any) => fn(client),
  };

  return { client, coachingRecords, voiceSessions, funnelEvents };
}

async function runTests() {
  let passed = 0;
  const realIds = new Set(VOICE_EXERCISES.map((e) => e.id));

  // 1. Generación de 30 misiones con ejercicios reales
  {
    const plan = buildThirtyDayPlan({ primaryObstacle: "RITMO_ACELERADO" });
    assert.equal(plan.missions.length, 30);
    for (let i = 0; i < 30; i++) {
      const m = plan.missions[i];
      assert.equal(m.day, i + 1);
      assert.ok(realIds.has(m.exercise.id), `Ejercicio inválido: ${m.exercise.id}`);
      assert.ok(m.objective.length > 5);
      assert.ok(m.instructions.length > 0);
      assert.ok(m.professionalSituation.length > 5);
      assert.ok(m.completionCriteria.length > 5);
      assert.ok(m.personalizationReason.length > 5);
    }
    console.log("PASS: 1. Generación de 30 misiones completas con ejercicios existentes");
    passed += 1;
  }

  // 2. Distribución correcta en cuatro etapas
  {
    const plan = buildThirtyDayPlan({});
    assert.equal(plan.stages.length, 4);
    assert.deepEqual(
      plan.stages.map((s) => [s.stage, s.totalDays]),
      [
        ["Fundamentos", 7],
        ["Desarrollo", 7],
        ["Aplicación profesional", 7],
        ["Consolidación y evaluación", 9],
      ]
    );
    assert.equal(plan.missions[0].stage, "Fundamentos");
    assert.equal(plan.missions[7].stage, "Desarrollo");
    assert.equal(plan.missions[14].stage, "Aplicación profesional");
    assert.equal(plan.missions[21].stage, "Consolidación y evaluación");
    console.log("PASS: 2. Distribución correcta en las cuatro etapas");
    passed += 1;
  }

  // 3. Personalización por obstáculo
  {
    const pRitmo = buildThirtyDayPlan({ primaryObstacle: "RITMO_ACELERADO" });
    const pMuletillas = buildThirtyDayPlan({ primaryObstacle: "MULETILLAS_Y_RODEOS" });
    assert.notEqual(pRitmo.missions[0].exercise.id, pMuletillas.missions[0].exercise.id);
    assert.ok(
      ["filler-killer", "less-is-more"].includes(pMuletillas.missions[0].exercise.id)
    );
    console.log("PASS: 3. Personalización prioritaria por obstáculo");
    passed += 1;
  }

  // 4. Personalización por arquetipo
  {
    const pAncla = buildThirtyDayPlan({
      observedArchetype: { id: "ANCLA_NEUROVOCAL" },
      primaryObstacle: "NINGUNO_CRITICO",
    });
    const pAnalitica = buildThirtyDayPlan({
      observedArchetype: { id: "AUTORIDAD_ANALITICA" },
      primaryObstacle: "NINGUNO_CRITICO",
    });
    assert.notEqual(
      pAncla.missions.slice(7, 14).map((m) => m.exercise.id).join(","),
      pAnalitica.missions.slice(7, 14).map((m) => m.exercise.id).join(",")
    );
    console.log("PASS: 4. Personalización por arquetipo observado en Desarrollo");
    passed += 1;
  }

  // 5. Incorporación de necesidades de desarrollo
  {
    const plan = buildThirtyDayPlan({
      observedArchetype: { id: "COMANDANTE_ESTRATEGICO" },
      developmentNeeds: ["Proyección diafragmática", "Síntesis ejecutiva"],
    });
    assert.ok(plan.missions[7].objective.includes("Proyección diafragmática"));
    assert.ok(plan.missions[8].objective.includes("Síntesis ejecutiva"));
    console.log("PASS: 5. Incorporación de necesidades de desarrollo");
    passed += 1;
  }

  // 6. Adaptación al historial
  {
    const pSinHistorial = buildThirtyDayPlan({
      observedArchetype: { id: "COMANDANTE_ESTRATEGICO" },
      primaryObstacle: "NINGUNO_CRITICO",
      completedExerciseIds: [],
    });
    const pConHistorial = buildThirtyDayPlan({
      observedArchetype: { id: "COMANDANTE_ESTRATEGICO" },
      primaryObstacle: "NINGUNO_CRITICO",
      completedExerciseIds: ["sentence-closure"],
    });
    assert.notEqual(pSinHistorial.missions[7].exercise.id, pConHistorial.missions[7].exercise.id);
    console.log("PASS: 6. Adaptación al historial de ejercicios completados");
    passed += 1;
  }

  // 7 & 8. Persistencia del diagnóstico inicial y recuperación sin reiniciar al re-evaluar voz
  {
    const mem = createInMemoryPrisma();
    mem.coachingRecords.push({
      id: "onb_1",
      sessionId: "s_1",
      payload: {
        userId: "user_A",
        answers: {
          goal: "liderazgo",
          obstacle: "muletillas",
          profession: "ventas",
          situation: "reuniones",
          cost: "alto",
          urgency: "alta",
        },
      },
      createdAt: new Date(1000),
    });
    mem.voiceSessions.push({
      id: "vs_1",
      userId: "user_A",
      wordsPerMinute: 175,
      avgPauseDuration: 0.3,
      pitchVariation: 15,
      energyStability: 55,
      fillerCount: 7,
      authorityScore: 52,
      createdAt: new Date(2000),
    });

    const firstGen = await generateThirtyDayPlan("user_A", mem.client);
    const initialPlanId = firstGen.planId;
    const initialObstacle = firstGen.plan.obstacleCode;

    // Llega una nueva sesión vocal mejorada después de 15 días: el plan NO debe reiniciarse
    mem.voiceSessions.push({
      id: "vs_2",
      userId: "user_A",
      wordsPerMinute: 138,
      avgPauseDuration: 0.75,
      pitchVariation: 30,
      energyStability: 80,
      fillerCount: 1,
      authorityScore: 81,
      createdAt: new Date(9000),
    });

    const recovered = await generateThirtyDayPlan("user_A", mem.client);
    assert.equal(recovered.planId, initialPlanId);
    assert.equal(recovered.plan.obstacleCode, initialObstacle);
    assert.equal(recovered.evaluation.metricComparison.hasComparison, true);
    assert.equal(recovered.evaluation.metricComparison.fillerDelta, -6);
    console.log("PASS: 7 & 8. Persistencia del diagnóstico inicial y recuperación intacta");
    passed += 2;
  }

  // 9, 10 & 11. Registro del progreso, prevención de duplicados y reanudación de pendientes
  {
    const mem = createInMemoryPrisma();
    await generateThirtyDayPlan("user_B", mem.client);

    const r1 = await updateDailyProgress({ userId: "user_B", day: 1 }, mem.client);
    assert.equal(r1.alreadyCompleted, false);
    assert.equal(r1.data.evaluation.completedCount, 1);

    // Duplicado en día 1
    const r1Dup = await updateDailyProgress({ userId: "user_B", day: 1 }, mem.client);
    assert.equal(r1Dup.alreadyCompleted, true);
    assert.equal(r1Dup.data.evaluation.completedCount, 1);

    // Usuario completa día 3 saltándose día 2: día 2 debe seguir pendiente (currentDay === 2)
    const r3 = await updateDailyProgress({ userId: "user_B", day: 3 }, mem.client);
    assert.equal(r3.data.plan.currentDay, 2);
    assert.ok(r3.data.evaluation.pendingDays.includes(2));

    console.log("PASS: 9, 10 & 11. Progreso persistido, prevención de duplicados y pendientes intactos");
    passed += 3;
  }

  // 12, 13 & 14. Productos Hotmart: sin compras, con Sin Miedo a Hablar, y con libro comprado
  {
    const mem = createInMemoryPrisma();
    const sinCompras = await generateThirtyDayPlan("user_C", mem.client);
    assert.ok(sinCompras.plan.recommendedProducts.length >= 1);
    assert.ok(sinCompras.plan.recommendedProducts.length <= 2);

    // Derecho de acceso activo para Sin Miedo a Hablar (ProductEntitlement)
    await mem.client.productEntitlement.create({
      data: {
        userId: "user_C",
        productId: "sin-miedo-a-hablar",
        status: "ACTIVE",
      },
    });
    const conCurso = await generateThirtyDayPlan("user_C", mem.client);
    assert.ok(conCurso.plan.ownedProducts.includes("sin-miedo-a-hablar"));
    assert.ok(
      !conCurso.plan.recommendedProducts.some((p) => p.slug === "sin-miedo-a-hablar")
    );

    // Derecho de acceso activo para Protocolo de Respuestas Inteligentes
    await mem.client.productEntitlement.create({
      data: {
        userId: "user_C",
        productId: "protocolo-respuestas-inteligentes",
        status: "ACTIVE",
      },
    });
    const conLibro = await generateThirtyDayPlan("user_C", mem.client);
    assert.ok(
      !conLibro.plan.recommendedProducts.some(
        (p) => p.slug === "protocolo-respuestas-inteligentes"
      )
    );

    console.log("PASS: 12, 13 & 14. Recomendaciones contextuales sin duplicar productos adquiridos");
    passed += 3;
  }

  // 15. Aislamiento entre usuarios
  {
    const mem = createInMemoryPrisma();
    await updateDailyProgress({ userId: "user_X", day: 1 }, mem.client);
    const planY = await generateThirtyDayPlan("user_Y", mem.client);
    assert.equal(planY.evaluation.completedCount, 0);
    assert.equal(planY.plan.currentDay, 1);
    console.log("PASS: 15. Aislamiento total entre usuarios");
    passed += 1;
  }

  // 16. Evaluación final y comparación de mediciones
  {
    const completedDays = Array.from({ length: 30 }, (_, i) => ({
      day: i + 1,
      completedAt: new Date().toISOString(),
    }));
    const plan = buildThirtyDayPlan({ completedDays });
    const evalFinal = evaluateTrainingProgress({
      plan,
      initialBaseline: {
        wordsPerMinute: 180,
        avgPauseDuration: 0.25,
        fillerCount: 9,
        authorityScore: 48,
        createdAt: "2026-01-01T00:00:00Z",
      },
      latestMetrics: {
        wordsPerMinute: 140,
        avgPauseDuration: 0.85,
        fillerCount: 2,
        authorityScore: 84,
        createdAt: "2026-01-30T00:00:00Z",
      },
    });
    assert.equal(evalFinal.completedCount, 30);
    assert.equal(evalFinal.percentage, 100);
    assert.equal(evalFinal.adherenceStatus, "COMPLETED");
    assert.equal(evalFinal.isFinalEvaluationReady, true);
    assert.equal(evalFinal.metricComparison.wpmDelta, -40);
    assert.equal(evalFinal.metricComparison.fillerDelta, -7);
    assert.equal(evalFinal.metricComparison.authorityDelta, 36);
    console.log("PASS: 16. Evaluación final y comparación de mediciones");
    passed += 1;
  }

  console.log(`\nResumen Fase 4: ${passed}/16 pruebas aprobadas.`);
}

runTests().catch((err) => {
  console.error("FAIL:", err);
  process.exit(1);
});
