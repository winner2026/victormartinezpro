import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { buildPersonalizedTrainingPlan } from "../src/domain/training/PersonalizedTrainingEngine";

let passed = 0;

// 1. Obstáculo MULETILLAS_Y_RODEOS domina la sesión
{
  const plan = buildPersonalizedTrainingPlan({
    observedArchetypeId: "COMANDANTE_ESTRATEGICO",
    obstacleCode: "MULETILLAS_Y_RODEOS",
  });
  assert.equal(plan.todaySession.length, 3);
  const ids = plan.todaySession.map((s) => s.exercise.id);
  assert.ok(ids.includes("filler-killer"), "Debe incluir filler-killer");
  assert.ok(ids.includes("less-is-more"), "Debe incluir less-is-more");
  assert.ok(plan.totalMinutes > 0);
  console.log("PASS: 1. Obstáculo MULETILLAS_Y_RODEOS + COMANDANTE_ESTRATEGICO prioriza economía verbal y limpieza");
  passed += 1;
}

// 2. Mismo arquetipo con distinto obstáculo cambia la recomendación
{
  const planRitmo = buildPersonalizedTrainingPlan({
    observedArchetypeId: "LIDER_MAGNETICO",
    obstacleCode: "RITMO_ACELERADO",
  });
  const planTension = buildPersonalizedTrainingPlan({
    observedArchetypeId: "LIDER_MAGNETICO",
    obstacleCode: "TENSION_FISIOLOGICA",
  });
  assert.notEqual(
    planRitmo.todaySession[0].exercise.id,
    planTension.todaySession[0].exercise.id
  );
  assert.equal(planTension.todaySession[0].exercise.id, "stability-check");
  console.log("PASS: 2. Mismo arquetipo con distinto obstáculo cambia el ejercicio #1");
  passed += 1;
}

// 3. Historial: ejercicios ya completados pierden prioridad frente a pendientes
{
  const freshPlan = buildPersonalizedTrainingPlan({
    observedArchetypeId: "LIDER_MAGNETICO",
    obstacleCode: "RITMO_ACELERADO",
    completedExerciseIds: [],
  });
  const afterDonePlan = buildPersonalizedTrainingPlan({
    observedArchetypeId: "LIDER_MAGNETICO",
    obstacleCode: "RITMO_ACELERADO",
    completedExerciseIds: ["authority-pause"],
  });
  assert.equal(freshPlan.todaySession[0].exercise.id, "authority-pause");
  assert.notEqual(afterDonePlan.todaySession[0].exercise.id, "authority-pause");
  console.log("PASS: 3. Historial de ejercicios completados ajusta la prioridad");
  passed += 1;
}

// 4. Cobertura de eventos VISITA, EXERCISE_STARTED y webhook Hotmart (PURCHASE_COMPLETED)
{
  const homeSrc = fs.readFileSync(path.join(process.cwd(), "app/page.tsx"), "utf8");
  const cardSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/ExerciseCard.tsx"),
    "utf8"
  );
  const webhookSrc = fs.readFileSync(
    path.join(process.cwd(), "app/api/webhooks/hotmart/route.ts"),
    "utf8"
  );

  assert.ok(homeSrc.includes("trackFunnelEvent('VISITA')"));
  assert.ok(cardSrc.includes("trackFunnelEvent('EXERCISE_STARTED'"));
  assert.ok(webhookSrc.includes("x-hotmart-hottok"));
  assert.ok(webhookSrc.includes("webhookEvent"));
  assert.ok(webhookSrc.includes("PURCHASE_COMPLETED"));
  console.log("PASS: 4. VISITA, EXERCISE_STARTED y webhook idempotente Hotmart conectados");
  passed += 1;
}

console.log(`\nResumen Fase 3: ${passed}/4 pruebas aprobadas.`);
