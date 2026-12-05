import assert from 'node:assert/strict';
import {
  PLAN_CONFIGS,
  STARTER_OFFER,
  isPlanAvailableForPurchase,
  migrateLegacyPlan,
} from '../src/types/Plan';

function run() {
  // 1. FREE: 3 análisis totales, sin historial permanente ni comparación
  assert.equal(PLAN_CONFIGS.FREE.maxAnalysesTotal, 3);
  assert.equal(PLAN_CONFIGS.FREE.maxAnalysesPerMonth, -1);
  assert.equal(PLAN_CONFIGS.FREE.hasHistory, false);
  assert.equal(PLAN_CONFIGS.FREE.hasReRecord, false);
  assert.equal(PLAN_CONFIGS.FREE.isAvailableForPurchase, false);
  console.log('1) Plan FREE (3 análisis, sin historial/comparación): OK');

  // 2. STARTER: 30 análisis/mes, historial, comparación, USD 12/mes
  assert.equal(PLAN_CONFIGS.STARTER.maxAnalysesTotal, -1);
  assert.equal(PLAN_CONFIGS.STARTER.maxAnalysesPerMonth, 30);
  assert.equal(PLAN_CONFIGS.STARTER.hasHistory, true);
  assert.equal(PLAN_CONFIGS.STARTER.hasReRecord, true);
  assert.equal(PLAN_CONFIGS.STARTER.isAvailableForPurchase, true);
  assert.equal(STARTER_OFFER.priceUsd, 12);
  assert.equal(STARTER_OFFER.monthlyAnalyses, 30);
  console.log('2) Plan STARTER (30/mes, USD 12, historial + comparación): OK');

  // 3. PREMIUM deshabilitado comercialmente
  assert.equal(isPlanAvailableForPurchase('STARTER'), true);
  assert.equal(isPlanAvailableForPurchase('PREMIUM'), false);
  assert.equal(isPlanAvailableForPurchase('FREE'), false);
  console.log('3) PREMIUM deshabilitado comercialmente (solo STARTER comprable): OK');

  // 4. Migración de planes heredados
  assert.equal(migrateLegacyPlan('VOICE_WEEKLY'), 'STARTER');
  assert.equal(migrateLegacyPlan('VOICE_MONTHLY'), 'STARTER');
  assert.equal(migrateLegacyPlan('UNKNOWN'), 'FREE');
  console.log('4) Migración de planes heredados: OK');
}

run();
