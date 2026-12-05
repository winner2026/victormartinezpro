import assert from 'node:assert/strict';
import { resolveEffectiveUserPlan, reserveAnalysisSlot } from '../src/lib/usage/checkUsage';

async function run() {
  type SubRow = {
    provider: string;
    product_id: string;
    status: string;
    current_period_end: Date | null;
  };

  const userPlans = new Map<string, string>();
  const starterSubs = new Map<string, SubRow>();
  const courseEntitlements = new Map<string, string[]>();
  const usageRows = new Map<string, { totalAnalyses: number; monthlyAnalyses: number; monthStart: Date }>();

  const makeMockDb = (): any => {
    const handlers = {
      $executeRawUnsafe: async () => 0,
      $executeRaw: async () => 1,
      $queryRaw: async (strings: TemplateStringsArray, ...values: any[]) => {
        const sql = strings.join(' ');
        if (sql.includes('FROM "users"')) {
          const [uid] = values;
          return [{ id: uid, plan: userPlans.get(uid) || 'FREE' }];
        }
        if (sql.includes('FROM "starter_subscriptions"')) {
          const [uid] = values;
          const sub = starterSubs.get(uid);
          return sub ? [sub] : [];
        }
        return [];
      },
      user: {
        findUnique: async ({ where }: any) => ({
          id: where.id,
          plan: userPlans.get(where.id) || 'FREE',
        }),
      },
      productEntitlement: {
        findMany: async ({ where }: any) =>
          (courseEntitlements.get(where.userId) || []).map((p) => ({ productId: p })),
      },
      usage: {
        findUnique: async ({ where }: any) => {
          const u = usageRows.get(where.userId);
          return u ? { userId: where.userId, ...u, planType: 'FREE' } : null;
        },
        update: async ({ where, data }: any) => {
          usageRows.set(where.userId, {
            totalAnalyses: data.totalAnalyses,
            monthlyAnalyses: data.monthlyAnalyses,
            monthStart: data.monthStart || new Date(),
          });
          return usageRows.get(where.userId);
        },
      },
      voiceSession: { count: async () => 0 },
    };

    return {
      ...handlers,
      $transaction: async (fn: any) => fn(handlers),
    };
  };

  const db = makeMockDb();
  const future = new Date(Date.now() + 20 * 24 * 60 * 60 * 1000);
  const past = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);

  // 1. Usuario FREE sin compras -> FREE
  userPlans.set('u1', 'FREE');
  assert.equal(await resolveEffectiveUserPlan('u1', db), 'FREE');
  console.log('1) Usuario FREE sin compras -> FREE: OK');

  // 2. Usuario con compra de Sin Miedo a Hablar (Hotmart) -> sigue siendo FREE
  userPlans.set('u2', 'FREE');
  courseEntitlements.set('u2', ['sin-miedo-a-hablar']);
  assert.equal(await resolveEffectiveUserPlan('u2', db), 'FREE');
  console.log('2) Usuario con compra de Sin Miedo a Hablar -> sigue siendo FREE: OK');

  // 3. Usuario con entitlement STARTER válido (Paddle) -> STARTER
  userPlans.set('u3', 'FREE');
  starterSubs.set('u3', {
    provider: 'paddle',
    product_id: 'voz-efectiva-starter',
    status: 'ACTIVE',
    current_period_end: future,
  });
  assert.equal(await resolveEffectiveUserPlan('u3', db), 'STARTER');
  console.log('3) Usuario con entitlement STARTER válido (Paddle) -> STARTER: OK');

  // 4. Usuario con entitlement STARTER vencido -> no conserva acceso (FREE)
  userPlans.set('u4', 'STARTER');
  starterSubs.set('u4', {
    provider: 'paddle',
    product_id: 'voz-efectiva-starter',
    status: 'ACTIVE',
    current_period_end: past,
  });
  assert.equal(await resolveEffectiveUserPlan('u4', db), 'FREE');
  console.log('4) Usuario con entitlement STARTER vencido -> FREE: OK');

  // 5. Compra del curso después de cancelar STARTER -> no reactiva STARTER
  userPlans.set('u5', 'STARTER');
  starterSubs.set('u5', {
    provider: 'paddle',
    product_id: 'voz-efectiva-starter',
    status: 'EXPIRED',
    current_period_end: past,
  });
  courseEntitlements.set('u5', ['sin-miedo-a-hablar']);
  assert.equal(await resolveEffectiveUserPlan('u5', db), 'FREE');
  console.log('5) Compra del curso tras cancelar STARTER -> sigue FREE: OK');

  // 6. Repetición de operaciones -> no duplica derechos ni contadores
  usageRows.set('u2', { totalAnalyses: 2, monthlyAnalyses: 2, monthStart: new Date() });
  const r1 = await reserveAnalysisSlot('u2', db);
  const r2 = await reserveAnalysisSlot('u2', db);
  assert.equal(r1.allowed, true);
  assert.equal(r2.allowed, false);
  assert.equal(r2.reason, 'FREE_LIMIT_REACHED');
  assert.equal(usageRows.get('u2')?.totalAnalyses, 3);
  console.log('6) Repetición de operaciones con curso Hotmart -> respeta límite FREE=3: OK');
}

run().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
