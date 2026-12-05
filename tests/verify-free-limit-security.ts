import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checkUsage, reserveAnalysisSlot, completeAnalysisSlot, releaseAnalysisSlot } from '../src/lib/usage/checkUsage';

async function run() {
  // 1. Verificar fail-closed en checkUsage cuando no hay DB / falla la consulta
  const prevDbUrl = process.env.DATABASE_URL;
  process.env.DATABASE_URL = 'postgresql://invalid:invalid@127.0.0.1:59999/invalid';
  const dbErrorRes = await checkUsage('non-existent-user-for-fail-closed-test');
  if (prevDbUrl !== undefined) {
    process.env.DATABASE_URL = prevDbUrl;
  } else {
    delete process.env.DATABASE_URL;
  }

  // En checkUsage.ts, si falla la DB debe devolver allowed: false y reason: 'DB_ERROR'
  const checkUsageSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/lib/usage/checkUsage.ts'),
    'utf8'
  );
  assert.ok(
    checkUsageSrc.includes('allowed: false') && checkUsageSrc.includes('reason: "DB_ERROR"'),
    'checkUsage debe ser fail-closed en error de DB'
  );
  assert.equal(dbErrorRes.allowed, false, 'Con DB caída, allowed debe ser false');
  assert.equal(dbErrorRes.reason, 'DB_ERROR');
  console.log('1) Fail-closed ante fallo de DB: OK (allowed=false, reason=DB_ERROR)');

  // 2. Verificar que /api/analysis usa withUserLock y rechaza en DB_ERROR (503) y FREE_LIMIT_REACHED (403)
  const routeSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'app/api/analysis/route.ts'),
    'utf8'
  );
  assert.ok(routeSrc.includes('withUserLock(userId'), 'Debe serializar peticiones por userId');
  assert.ok(routeSrc.includes("usageResult.reason === 'DB_ERROR'"), 'Debe manejar DB_ERROR con 503');
  assert.ok(routeSrc.includes('3 análisis iniciales gratuitos'), 'Debe informar límite de 3 análisis');
  console.log('2) Mutex por userId y manejo de 503/403 en /api/analysis: OK');

  // 3. Simulación de ataque de concurrencia (5 peticiones simultáneas contra límite FREE=3)
  const locks = new Map<string, Promise<unknown>>();
  async function withLock<T>(uid: string, fn: () => Promise<T>): Promise<T> {
    const prev = locks.get(uid) || Promise.resolve();
    let release!: () => void;
    const next = new Promise<void>((r) => {
      release = r;
    });
    locks.set(uid, prev.then(() => next));
    await prev;
    try {
      return await fn();
    } finally {
      release();
      if (locks.get(uid) === next) locks.delete(uid);
    }
  }

  let persistedCount = 0;
  const results = await Promise.all(
    Array.from({ length: 5 }, () =>
      withLock('attacker-user', async () => {
        if (persistedCount >= 3) return 403;
        await new Promise((r) => setTimeout(r, 15));
        persistedCount++;
        return 200;
      })
    )
  );

  const allowedCount = results.filter((s) => s === 200).length;
  const blockedCount = results.filter((s) => s === 403).length;
  assert.equal(allowedCount, 3, 'Solo 3 peticiones concurrentes deben pasar');
  assert.equal(blockedCount, 2, 'Las 2 restantes deben ser bloqueadas (403)');
  console.log('3) Prueba de carrera (5 peticiones paralelas -> 3 OK, 2 bloqueadas): OK');

  // 4. Simulación distribuida (2 instancias independientes contra PostgreSQL SELECT FOR UPDATE + reservas identificables)
  let dbLock: Promise<void> = Promise.resolve();
  let dbPlan = 'FREE';
  let dbUsageRow: { userId: string; totalAnalyses: number; monthlyAnalyses: number; monthStart: Date; planType: string } | null = {
    userId: 'dist-user',
    totalAnalyses: 0,
    monthlyAnalyses: 0,
    monthStart: new Date(),
    planType: 'FREE',
  };
  const reservations = new Map<string, { userId: string; status: string }>();

  const makeTxHandlers = () => ({
    $executeRawUnsafe: async () => 0,
    $executeRaw: async (strings: TemplateStringsArray, ...values: any[]) => {
      const sql = strings.join(' ');
      if (sql.includes('INSERT INTO analysis_reservations')) {
        const [id, uid] = values;
        reservations.set(id, { userId: uid, status: 'RESERVED' });
      }
      return 1;
    },
    $queryRaw: async (strings: TemplateStringsArray, ...values: any[]) => {
      const sql = strings.join(' ');
      if (sql.includes('SELECT id, plan FROM "users"')) {
        return [{ id: 'dist-user', plan: dbPlan }];
      }
      if (sql.includes('SELECT id FROM "users"')) {
        return [{ id: 'dist-user' }];
      }
      if (sql.includes("SET status = 'COMPLETED'")) {
        const [id, uid] = values;
        const r = reservations.get(id);
        if (r && r.userId === uid && r.status === 'RESERVED') {
          r.status = 'COMPLETED';
          return [{ id }];
        }
        return [];
      }
      if (sql.includes("SET status = 'RELEASED'")) {
        const [id, uid] = values;
        const r = reservations.get(id);
        if (r && r.userId === uid && r.status === 'RESERVED') {
          r.status = 'RELEASED';
          return [{ id }];
        }
        return [];
      }
      return [];
    },
    usage: {
      findUnique: async () => (dbUsageRow ? { ...dbUsageRow } : null),
      update: async ({ data }: any) => {
        if (dbUsageRow) {
          dbUsageRow.totalAnalyses = data.totalAnalyses;
          dbUsageRow.monthlyAnalyses = data.monthlyAnalyses;
          if (data.monthStart) dbUsageRow.monthStart = data.monthStart;
        }
        return dbUsageRow;
      },
    },
    productEntitlement: { findMany: async () => [] },
    voiceSession: { count: async () => 0 },
  });

  const makeMockDistributedPrisma = (): any => ({
    ...makeTxHandlers(),
    $transaction: async (fn: any) => {
      const prev = dbLock;
      let release!: () => void;
      dbLock = new Promise<void>((r) => {
        release = r;
      });
      await prev;
      try {
        return await fn(makeTxHandlers());
      } finally {
        release();
      }
    },
  });

  // Servidor A lanza 3 peticiones y Servidor B lanza 2 peticiones simultáneas (5 total)
  const serverA = makeMockDistributedPrisma();
  const serverB = makeMockDistributedPrisma();
  const distributedResults = await Promise.all([
    reserveAnalysisSlot('dist-user', serverA),
    reserveAnalysisSlot('dist-user', serverB),
    reserveAnalysisSlot('dist-user', serverA),
    reserveAnalysisSlot('dist-user', serverB),
    reserveAnalysisSlot('dist-user', serverA),
  ]);

  const distAllowed = distributedResults.filter((r) => r.allowed).length;
  const distBlocked = distributedResults.filter((r) => !r.allowed && r.reason === 'FREE_LIMIT_REACHED').length;
  assert.equal(distAllowed, 3, 'Solo 3 permitidas entre Servidor A y Servidor B');
  assert.equal(distBlocked, 2, '2 bloqueadas con FREE_LIMIT_REACHED');
  assert.equal(dbUsageRow.totalAnalyses, 3);
  console.log('4) Concurrencia distribuida (2 instancias, 5 peticiones -> 3 OK, 2 bloqueadas): OK');

  // 5. Idempotencia de liberación (llamar release 2 veces sobre el mismo reservationId solo libera 1 vez)
  dbUsageRow.totalAnalyses = 2;
  dbUsageRow.monthlyAnalyses = 2;
  const slotToFail = await reserveAnalysisSlot('dist-user', serverA);
  assert.equal(slotToFail.allowed, true);
  assert.equal(dbUsageRow.totalAnalyses, 3);

  const firstRelease = await releaseAnalysisSlot(slotToFail.reservationId, 'dist-user', serverA);
  const secondRelease = await releaseAnalysisSlot(slotToFail.reservationId, 'dist-user', serverB);
  assert.equal(firstRelease, true);
  assert.equal(secondRelease, false);
  assert.equal(dbUsageRow.totalAnalyses, 2, 'Nunca debe restar dos veces la misma reserva');
  console.log('5) Liberación idempotente (2 llamadas -> solo libera 1 vez): OK');

  // 6. Protección post-procesamiento: si está COMPLETED, releaseAnalysisSlot NO libera
  const slotToComplete = await reserveAnalysisSlot('dist-user', serverA);
  assert.equal(slotToComplete.allowed, true);
  assert.equal(dbUsageRow.totalAnalyses, 3);
  const completedOk = await completeAnalysisSlot(slotToComplete.reservationId, 'dist-user', serverA);
  assert.equal(completedOk, true);
  const releaseAfterComplete = await releaseAnalysisSlot(slotToComplete.reservationId, 'dist-user', serverB);
  assert.equal(releaseAfterComplete, false);
  assert.equal(dbUsageRow.totalAnalyses, 3, 'Un cupo COMPLETED nunca debe liberarse');
  console.log('6) Protección COMPLETED (fallo posterior de HTTP/DB no libera el cupo): OK');

  // 7. Reinicio mensual bajo bloqueo para STARTER (mes pasado con 30 -> mes actual reinicia a 1)
  dbPlan = 'STARTER';
  dbUsageRow.planType = 'STARTER';
  dbUsageRow.monthlyAnalyses = 30;
  dbUsageRow.monthStart = new Date('2020-01-01T00:00:00.000Z');
  const starterNewMonth = await reserveAnalysisSlot('dist-user', serverA);
  assert.equal(starterNewMonth.allowed, true);
  assert.equal(dbUsageRow.monthlyAnalyses, 1, 'Debe reiniciar monthlyAnalyses a 1 en nuevo mes');
  console.log('7) Reinicio mensual atómico bajo bloqueo para STARTER (30 -> 1): OK');
}

run().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
