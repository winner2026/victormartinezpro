import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { linkOnboardingGuestToAuthenticatedUser } from '../src/lib/auth/resolveCanonicalUser';
import { FUNNEL_EVENT_NAMES, computeFunnelMetrics } from '../src/lib/events/funnelTracker';

async function run() {
  // 1. Verificar configuración explícita de persistencia de sesión (30 días JWT)
  const authOptionsSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/lib/authOptions.ts'),
    'utf8'
  );
  assert.ok(authOptionsSrc.includes('strategy: "jwt"'), 'Debe usar strategy jwt');
  assert.ok(authOptionsSrc.includes('30 * 24 * 60 * 60'), 'Debe configurar maxAge de 30 días');
  console.log('1) Sesión JWT persistente (30 días): OK');

  // 2. Verificar vinculación de historial de onboarding_uid -> userId permanente de Google
  let movedSessionsWhere: any = null;
  let movedSessionsData: any = null;
  let updatedOnboardingWhere: any = null;
  let updatedUsageWhere: any = null;

  const mockPrismaMatch: any = {
    $transaction: async (fn: any) =>
      fn({
        user: {
          findUnique: async ({ where }: any) => {
            if (where.id === 'guest-uid-1') return { id: 'guest-uid-1', email: 'santiago@empresa.com' };
            if (where.id === 'google-uid-99') return { id: 'google-uid-99', email: 'santiago@empresa.com' };
            return null;
          },
        },
        voiceSession: {
          updateMany: async ({ where, data }: any) => {
            movedSessionsWhere = where;
            movedSessionsData = data;
            return { count: 2 };
          },
        },
        funnelEvent: {
          updateMany: async () => ({ count: 3 }),
        },
        onboardingProfile: {
          findUnique: async ({ where }: any) =>
            where.userId === 'guest-uid-1' ? { userId: 'guest-uid-1' } : null,
          update: async ({ where }: any) => {
            updatedOnboardingWhere = where;
          },
        },
        usage: {
          findUnique: async ({ where }: any) =>
            where.userId === 'guest-uid-1' ? { userId: 'guest-uid-1' } : null,
          update: async ({ where }: any) => {
            updatedUsageWhere = where;
          },
        },
      }),
  };

  const linkOk = await linkOnboardingGuestToAuthenticatedUser(
    {
      onboardingUserId: 'guest-uid-1',
      authenticatedUserId: 'google-uid-99',
      authenticatedEmail: 'santiago@empresa.com',
    },
    mockPrismaMatch
  );

  assert.equal(linkOk.linked, true);
  assert.equal(linkOk.movedVoiceSessions, 2);
  assert.equal(movedSessionsWhere.userId, 'guest-uid-1');
  assert.equal(movedSessionsData.userId, 'google-uid-99');
  assert.equal(updatedOnboardingWhere.userId, 'guest-uid-1');
  assert.equal(updatedUsageWhere.userId, 'guest-uid-1');
  console.log('2) Vinculación de historial y perfil al userId permanente: OK');

  // 3. Verificar rechazo si los correos no coinciden (seguridad)
  const mockPrismaMismatch: any = {
    $transaction: async (fn: any) =>
      fn({
        user: {
          findUnique: async ({ where }: any) => {
            if (where.id === 'guest-uid-1') return { id: 'guest-uid-1', email: 'otro@empresa.com' };
            if (where.id === 'google-uid-99') return { id: 'google-uid-99', email: 'santiago@empresa.com' };
            return null;
          },
        },
      }),
  };

  const linkMismatch = await linkOnboardingGuestToAuthenticatedUser(
    {
      onboardingUserId: 'guest-uid-1',
      authenticatedUserId: 'google-uid-99',
      authenticatedEmail: 'santiago@empresa.com',
    },
    mockPrismaMismatch
  );
  assert.equal(linkMismatch.linked, false);
  assert.equal(linkMismatch.reason, 'OWNERSHIP_MISMATCH');
  console.log('3) Protección contra mezcla de cuentas distintas (OWNERSHIP_MISMATCH): OK');

  // 4. Verificar nuevos eventos de embudo, cohorte de usuarios únicos y errores OAuth vs abandonos
  for (const ev of [
    'GOOGLE_SIGNIN_CLICKED',
    'GOOGLE_SIGNIN_COMPLETED',
    'GOOGLE_SIGNIN_FAILED',
    'HISTORY_SAVE_OFFER_VIEWED',
    'HISTORY_SAVE_ACCEPTED',
  ] as const) {
    assert.ok(FUNNEL_EVENT_NAMES.includes(ev), `Falta evento ${ev}`);
  }

  const mockPrismaMetrics: any = {
    funnelEvent: {
      groupBy: async () => [
        { eventName: 'VOICE_ANALYSIS_COMPLETED', _count: { _all: 10 } },
        { eventName: 'HISTORY_SAVE_OFFER_VIEWED', _count: { _all: 8 } },
        { eventName: 'GOOGLE_SIGNIN_CLICKED', _count: { _all: 6 } },
        { eventName: 'GOOGLE_SIGNIN_COMPLETED', _count: { _all: 2 } },
        { eventName: 'GOOGLE_SIGNIN_FAILED', _count: { _all: 1 } },
        { eventName: 'HISTORY_SAVE_ACCEPTED', _count: { _all: 2 } },
      ],
      findMany: async ({ where }: any) => {
        if (where?.eventName?.in?.includes('VOICE_ANALYSIS_COMPLETED')) {
          const fifteenMinAgo = new Date(Date.now() - 15 * 60 * 1000);
          const oneMinAgo = new Date(Date.now() - 60 * 1000);
          return [
            // u1: evento previo anónimo + evento posterior autenticado -> debe contar como 1 usuario único
            { eventName: 'VOICE_ANALYSIS_COMPLETED', userId: null, anonymousId: 'anon-1', sessionId: null, createdAt: fifteenMinAgo, metadata: {} },
            { eventName: 'VOICE_ANALYSIS_COMPLETED', userId: 'u1', anonymousId: 'anon-1', sessionId: null, createdAt: fifteenMinAgo, metadata: {} },
            { eventName: 'VOICE_ANALYSIS_COMPLETED', userId: 'u2', anonymousId: null, sessionId: null, createdAt: fifteenMinAgo, metadata: {} },
            { eventName: 'VOICE_ANALYSIS_COMPLETED', userId: 'u3', anonymousId: null, sessionId: null, createdAt: fifteenMinAgo, metadata: {} },
            { eventName: 'VOICE_ANALYSIS_COMPLETED', userId: 'u4', anonymousId: null, sessionId: null, createdAt: oneMinAgo, metadata: {} },
            // oferta vista por u1..u4
            { eventName: 'HISTORY_SAVE_OFFER_VIEWED', userId: 'u1', anonymousId: 'anon-1', sessionId: null, createdAt: fifteenMinAgo, metadata: {} },
            { eventName: 'HISTORY_SAVE_OFFER_VIEWED', userId: 'u2', anonymousId: null, sessionId: null, createdAt: fifteenMinAgo, metadata: {} },
            { eventName: 'HISTORY_SAVE_OFFER_VIEWED', userId: 'u3', anonymousId: null, sessionId: null, createdAt: fifteenMinAgo, metadata: {} },
            { eventName: 'HISTORY_SAVE_OFFER_VIEWED', userId: 'u4', anonymousId: null, sessionId: null, createdAt: oneMinAgo, metadata: {} },
            // clic en Google: u1 (2 veces -> 1), u2 (error técnico), u3 (maduro -> abandono), u4 (reciente 1m -> NO abandono)
            { eventName: 'GOOGLE_SIGNIN_CLICKED', userId: null, anonymousId: 'anon-1', sessionId: null, createdAt: fifteenMinAgo, metadata: {} },
            { eventName: 'GOOGLE_SIGNIN_CLICKED', userId: 'u1', anonymousId: 'anon-1', sessionId: null, createdAt: fifteenMinAgo, metadata: {} },
            { eventName: 'GOOGLE_SIGNIN_CLICKED', userId: 'u2', anonymousId: null, sessionId: null, createdAt: fifteenMinAgo, metadata: {} },
            { eventName: 'GOOGLE_SIGNIN_CLICKED', userId: 'u3', anonymousId: null, sessionId: null, createdAt: fifteenMinAgo, metadata: {} },
            { eventName: 'GOOGLE_SIGNIN_CLICKED', userId: 'u4', anonymousId: null, sessionId: null, createdAt: oneMinAgo, metadata: {} },
            // u1 completa y acepta; u2 falla OAuth técnico
            { eventName: 'GOOGLE_SIGNIN_COMPLETED', userId: 'u1', anonymousId: 'anon-1', sessionId: null, createdAt: fifteenMinAgo, metadata: {} },
            { eventName: 'HISTORY_SAVE_ACCEPTED', userId: 'u1', anonymousId: 'anon-1', sessionId: null, createdAt: fifteenMinAgo, metadata: {} },
            { eventName: 'GOOGLE_SIGNIN_FAILED', userId: 'u2', anonymousId: null, sessionId: null, createdAt: fifteenMinAgo, metadata: { oauthCategory: 'config_or_technical' } },
          ];
        }
        return [];
      },
    },
  };

  const summary = await computeFunnelMetrics(mockPrismaMetrics);
  assert.equal(summary.activationCohort.uniqueUsers.analysisCompleted, 4);
  assert.equal(summary.activationCohort.uniqueUsers.googleClicked, 4);
  assert.equal(summary.activationCohort.uniqueUsers.googleCompleted, 1);
  assert.equal(summary.activationCohort.uniqueUsers.oauthErrors, 1);
  assert.equal(summary.activationCohort.uniqueUsers.voluntaryDropOffs, 1);
  assert.equal(summary.activationCohort.oauthBreakdown.configOrTechnical, 1);
  assert.equal(summary.activationCohort.rates.postAnalysisRegistrationRate, '25.0%');
  console.log('4) Cohorte única (anon->user unido, ventana madura 10m, OAuth breakdown): OK');
}

run().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
