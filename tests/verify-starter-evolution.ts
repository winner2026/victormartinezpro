import assert from 'node:assert/strict';
import {
  getStarterDashboardData,
  setStarterGoal,
  type StarterGoalKey,
} from '../src/application/starter/starterEvolutionService';
import {
  getStarterProfile,
  saveStarterProfile,
  buildFourWeekProgram,
} from '../src/application/starter/starterProfileService';

async function run() {
  // Simulación de PostgreSQL en memoria para probar los 8 escenarios
  const userPlans = new Map<string, 'FREE' | 'STARTER'>([
    ['free-user', 'FREE'],
    ['starter-user', 'STARTER'],
  ]);
  const storedGoals = new Map<string, StarterGoalKey>();
  const storedSessions = new Map<string, Array<any>>([
    ['free-user', [{ id: 's0', createdAt: new Date(), authorityScore: 45, authorityLevel: 'LOW', pauseCount: 1, avgPauseDuration: 0.4, energyStability: 0.6, pitchVariation: 25 }]],
    ['starter-user', []],
  ]);

  const mockPrisma: any = {
    $executeRawUnsafe: async () => 0,
    $executeRaw: async (strings: TemplateStringsArray, ...values: any[]) => {
      const sql = strings.join(' ');
      if (sql.includes('INSERT INTO starter_goals')) {
        const [uid, goalKey] = values;
        storedGoals.set(uid, goalKey);
      }
      return 1;
    },
    $queryRaw: async (strings: TemplateStringsArray, ...values: any[]) => {
      const sql = strings.join(' ');
      if (sql.includes('SELECT goal_key FROM starter_goals')) {
        const [uid] = values;
        const g = storedGoals.get(uid);
        return g ? [{ goal_key: g }] : [];
      }
      return [];
    },
    voiceSession: {
      findMany: async ({ where }: any) => storedSessions.get(where.userId) || [],
    },
  };

  const planResolver = async (uid: string) => userPlans.get(uid) || 'FREE';
  const usageChecker = async (uid: string) => {
    const count = (storedSessions.get(uid) || []).length;
    return { allowed: true, currentUsage: count, maxAllowed: 30, resetsAt: '2027-01-01T00:00:00.000Z' };
  };

  // 1. Usuario FREE no accede al dashboard STARTER ni puede guardar objetivo
  const freeDash = await getStarterDashboardData('free-user', { customPrisma: mockPrisma, planResolver, usageChecker });
  assert.equal(freeDash.allowed, false);
  if (!freeDash.allowed) assert.equal(freeDash.reason, 'STARTER_REQUIRED');

  const freeGoal = await setStarterGoal('free-user', 'PAUSAS', mockPrisma, planResolver);
  assert.equal(freeGoal.allowed, false);
  assert.equal(freeGoal.reason, 'STARTER_REQUIRED');
  console.log('1) Usuario FREE bloqueado en dashboard y objetivo (STARTER_REQUIRED): OK');

  // 2. Usuario STARTER nuevo: ve su panel sin datos históricos
  const starterNew = await getStarterDashboardData('starter-user', { customPrisma: mockPrisma, planResolver, usageChecker });
  assert.equal(starterNew.allowed, true);
  if (starterNew.allowed) {
    assert.equal(starterNew.data.totalEvaluations, 0);
    assert.equal(starterNew.data.monthlyUsage.used, 0);
    assert.equal(starterNew.data.monthlyUsage.limit, 30);
    assert.equal(starterNew.data.monthlySummary.hasEnoughDataToCompare, false);
  }
  console.log('2) Usuario STARTER nuevo (0 evaluaciones, 0/30): OK');

  // 3. Usuario STARTER selecciona objetivo PAUSAS y persiste
  const setGoalRes = await setStarterGoal('starter-user', 'PAUSAS', mockPrisma, planResolver);
  assert.equal(setGoalRes.allowed, true);
  const afterGoal = await getStarterDashboardData('starter-user', { customPrisma: mockPrisma, planResolver, usageChecker });
  assert.equal(afterGoal.allowed, true);
  if (afterGoal.allowed) {
    assert.equal(afterGoal.data.selectedGoal, 'PAUSAS');
  }
  console.log('3) Objetivo personal PAUSAS persistido en PostgreSQL: OK');

  // 4. Con 1 sola evaluación en el mes calendario NO inventa comparación
  const now = new Date();
  const firstOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 10, 0, 0));
  storedSessions.get('starter-user')!.push({
    id: 'eval-1',
    createdAt: firstOfMonth,
    authorityScore: 52,
    authorityLevel: 'MEDIUM',
    pauseCount: 2,
    avgPauseDuration: 0.45,
    energyStability: 0.65,
    pitchVariation: 30,
  });
  const oneEval = await getStarterDashboardData('starter-user', { customPrisma: mockPrisma, planResolver, usageChecker, now });
  assert.equal(oneEval.allowed, true);
  if (oneEval.allowed) {
    assert.equal(oneEval.data.monthlySummary.hasEnoughDataToCompare, false);
    assert.ok(oneEval.data.monthlySummary.message.includes('Todavía no hay datos suficientes'));
  }
  console.log('4) Con 1 sola evaluación no inventa mejora ni comparación: OK');

  // 5. Con 2 evaluaciones muestra comparación real y ciclo de 3-5 días
  storedSessions.get('starter-user')!.push({
    id: 'eval-2',
    createdAt: now,
    authorityScore: 68,
    authorityLevel: 'MEDIUM',
    pauseCount: 5,
    avgPauseDuration: 0.75,
    energyStability: 0.82,
    pitchVariation: 42,
  });
  const twoEvals = await getStarterDashboardData('starter-user', { customPrisma: mockPrisma, planResolver, usageChecker, now });
  assert.equal(twoEvals.allowed, true);
  if (twoEvals.allowed) {
    assert.equal(twoEvals.data.monthlySummary.hasEnoughDataToCompare, true);
    const pauseDelta = twoEvals.data.monthlySummary.deltas.find((d) => d.metric === 'pauseCount');
    assert.equal(pauseDelta?.delta, 3);
    assert.equal(twoEvals.data.nextStep.daysBetweenRecommended, '3–5 días');
    assert.ok(twoEvals.data.nextStep.suggestedNextEvaluationAt !== null);
  }
  console.log('5) Comparación real entre 2 evaluaciones + próximo paso 3-5 días: OK');

  // 6. Cambio de dispositivo (misma identidad canónica) conserva datos
  const anotherDevice = await getStarterDashboardData('starter-user', { customPrisma: mockPrisma, planResolver, usageChecker, now });
  assert.equal(anotherDevice.allowed, true);
  if (anotherDevice.allowed) {
    assert.equal(anotherDevice.data.selectedGoal, 'PAUSAS');
    assert.equal(anotherDevice.data.totalEvaluations, 2);
  }
  console.log('6) Cambio de dispositivo conserva objetivo e historial: OK');

  // 7 y 8. Cancelación (vuelve a FREE) pierde acceso, pero al renovar (STARTER) recupera todo sin pérdida
  userPlans.set('starter-user', 'FREE');
  const canceled = await getStarterDashboardData('starter-user', { customPrisma: mockPrisma, planResolver, usageChecker, now });
  assert.equal(canceled.allowed, false);

  userPlans.set('starter-user', 'STARTER');
  const renewed = await getStarterDashboardData('starter-user', { customPrisma: mockPrisma, planResolver, usageChecker, now });
  assert.equal(renewed.allowed, true);
  if (renewed.allowed) {
    assert.equal(renewed.data.selectedGoal, 'PAUSAS');
    assert.equal(renewed.data.totalEvaluations, 2);
  }
  console.log('7-8) Cancelación bloquea acceso sin borrar datos; renovación recupera todo: OK');

  // 9. Cuestionario de 12 preguntas exclusivo STARTER + programa diferenciado de 4 semanas
  const storedProfiles = new Map<string, Record<string, string>>();
  const mockProfilePrisma: any = {
    $executeRawUnsafe: async () => 0,
    $executeRaw: async (strings: TemplateStringsArray, ...values: any[]) => {
      const sql = strings.join(' ');
      if (sql.includes('INSERT INTO starter_profiles')) {
        const [uid, jsonStr] = values;
        storedProfiles.set(uid, JSON.parse(jsonStr));
      }
      return 1;
    },
    $queryRaw: async (strings: TemplateStringsArray, ...values: any[]) => {
      const sql = strings.join(' ');
      if (sql.includes('SELECT answers, updated_at FROM starter_profiles')) {
        const [uid] = values;
        const a = storedProfiles.get(uid);
        return a ? [{ answers: a, updated_at: new Date() }] : [];
      }
      return [];
    },
  };

  const freeProf = await getStarterProfile('free-user', { customPrisma: mockProfilePrisma, planResolver });
  assert.equal(freeProf.allowed, false);

  const execAnswers = {
    objective: 'liderazgo',
    profession: 'direccion',
    cost: 'baja_presencia',
    fearSymptom: 'temblor',
    speakingPace: 'monotono_plano',
    fillerWords: 'ante_preguntas',
    highStakesScenario: 'juntas_directivas',
    impromptuAbility: 'bloqueo_total',
    vocalTone: 'debil_apagada',
    audienceSize: 'pequeno_1_5',
    urgency: 'critica_inmediata',
    archetypeVector: 'lider_magnetico',
  };
  const salesAnswers = {
    ...execAnswers,
    objective: 'ventas',
    fearSymptom: 'aceleracion',
    speakingPace: 'demasiado_rapido',
    highStakesScenario: 'negociacion_1a1',
    impromptuAbility: 'rodeos_largos',
    vocalTone: 'aceptable_sin_peso',
    archetypeVector: 'persuasor_estrategico',
  };

  const savedExec = await saveStarterProfile('starter-user', execAnswers, { customPrisma: mockProfilePrisma, planResolver });
  assert.equal(savedExec.allowed, true);
  if (savedExec.allowed) {
    assert.equal(savedExec.data.completed, true);
    assert.equal(savedExec.data.fourWeekProgram.length, 4);
  }
  const progExec = buildFourWeekProgram(execAnswers);
  const progSales = buildFourWeekProgram(salesAnswers);
  assert.notEqual(progExec[0].exercise, progSales[0].exercise, 'Perfiles distintos deben recibir ejercicios distintos');
  assert.notEqual(progExec[3].focus, progSales[3].focus, 'Perfiles distintos deben tener foco distinto en semana 4');
  console.log('9) Cuestionario 12 preguntas exclusivo STARTER y programa personalizado de 4 semanas: OK');
}

run().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
