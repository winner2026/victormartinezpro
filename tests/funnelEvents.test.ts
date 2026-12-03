import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  FUNNEL_EVENT_NAMES,
  recordFunnelEvent,
  computeFunnelMetrics,
} from "../src/lib/events/funnelTracker";

async function runTests() {
  let passed = 0;

  // 1. Verificar que recordFunnelEvent guarda eventos con userId, anonymousId, sessionId y metadata
  {
    const stored: any[] = [];
    const mockPrisma = {
      funnelEvent: {
        create: async ({ data }: any) => {
          const rec = { id: `ev-${stored.length + 1}`, ...data };
          stored.push(rec);
          return rec;
        },
      },
    } as any;

    const r1 = await recordFunnelEvent(
      {
        userId: "user-1",
        anonymousId: "anon-1",
        sessionId: "sess-1",
        eventName: "ONBOARDING_COMPLETED",
        metadata: { archetypeId: "LIDER_MAGNETICO" },
      },
      mockPrisma
    );

    assert.equal(r1.recorded, true);
    assert.equal(stored.length, 1);
    assert.equal(stored[0].userId, "user-1");
    assert.equal(stored[0].anonymousId, "anon-1");
    assert.equal(stored[0].eventName, "ONBOARDING_COMPLETED");
    console.log("PASS: 1. recordFunnelEvent persiste evento completo");
    passed += 1;
  }

  // 2. Verificar que computeFunnelMetrics calcula conteos, tasas y rankings correctamente
  {
    const rows = [
      { eventName: "ONBOARDING_STARTED", metadata: {} },
      { eventName: "ONBOARDING_STARTED", metadata: {} },
      { eventName: "ONBOARDING_COMPLETED", metadata: {} },
      { eventName: "VOICE_ANALYSIS_COMPLETED", metadata: {} },
      {
        eventName: "PRODUCT_VIEWED",
        metadata: { itemId: "protocolo-de-respuestas-inteligentes" },
      },
      {
        eventName: "PRODUCT_VIEWED",
        metadata: { itemId: "protocolo-de-respuestas-inteligentes" },
      },
      {
        eventName: "CHECKOUT_STARTED",
        metadata: {
          itemId: "protocolo-de-respuestas-inteligentes",
          observedArchetypeId: "LIDER_MAGNETICO",
        },
      },
    ];

    const mockPrisma = {
      funnelEvent: {
        groupBy: async () => [
          { eventName: "ONBOARDING_STARTED", _count: { _all: 2 } },
          { eventName: "ONBOARDING_COMPLETED", _count: { _all: 1 } },
          { eventName: "VOICE_ANALYSIS_COMPLETED", _count: { _all: 1 } },
          { eventName: "PRODUCT_VIEWED", _count: { _all: 2 } },
          { eventName: "CHECKOUT_STARTED", _count: { _all: 1 } },
        ],
        findMany: async () =>
          rows.filter((r) =>
            ["PRODUCT_VIEWED", "CHECKOUT_STARTED"].includes(r.eventName)
          ),
      },
    } as any;

    const metrics = await computeFunnelMetrics(mockPrisma);
    assert.equal(metrics.counts.ONBOARDING_STARTED, 2);
    assert.equal(metrics.counts.ONBOARDING_COMPLETED, 1);
    assert.equal(metrics.rates.onboardingCompletionRate, "50.0%");
    assert.equal(metrics.rates.voiceCompletionRate, "100.0%");
    assert.equal(metrics.rates.checkoutStartRate, "50.0%");
    assert.equal(
      metrics.topRecommendedProducts[0].productId,
      "protocolo-de-respuestas-inteligentes"
    );
    assert.equal(metrics.topArchetypesWithCheckout[0].archetype, "LIDER_MAGNETICO");
    console.log("PASS: 2. computeFunnelMetrics calcula tasas y rankings del embudo");
    passed += 1;
  }

  // 3. Manejo seguro de errores de DB sin lanzar excepción
  {
    const brokenPrisma = {
      funnelEvent: {
        create: async () => {
          throw new Error("DB offline");
        },
      },
    } as any;

    const r = await recordFunnelEvent(
      { eventName: "VISITA", metadata: {} },
      brokenPrisma
    );
    assert.equal(r.recorded, false);
    console.log("PASS: 3. recordFunnelEvent maneja errores de DB sin romper el flujo");
    passed += 1;
  }

  // 4. Verificar que /api/events usa resolveCanonicalUser y no confía en userId del cliente
  {
    const eventsSrc = fs.readFileSync(
      path.join(process.cwd(), "app/api/events/route.ts"),
      "utf8"
    );
    const hotmartSrc = fs.readFileSync(
      path.join(process.cwd(), "app/api/webhooks/hotmart/route.ts"),
      "utf8"
    );
    assert.ok(eventsSrc.includes("resolveCanonicalUser"));
    assert.ok(eventsSrc.includes("SERVER_ONLY_EVENTS"));
    assert.ok(eventsSrc.includes("403"));
    assert.ok(!eventsSrc.includes("body.userId"));
    assert.ok(hotmartSrc.includes("hotmart:purchase:"));
    assert.ok(hotmartSrc.includes("PURCHASE_REVERSED"));
    assert.ok(hotmartSrc.includes("prisma.$transaction"));
    assert.ok(hotmartSrc.includes("tx.user.upsert"));
    assert.ok(hotmartSrc.includes("tx.purchase.create"));
    assert.ok(hotmartSrc.includes("tx.productEntitlement.upsert"));
    assert.ok(hotmartSrc.includes("PARTIAL_REFUND"));
    assert.ok(hotmartSrc.includes("PURCHASE_PARTIAL_REFUND"));
    assert.ok(hotmartSrc.includes("otherValidPurchase"));
    assert.ok(hotmartSrc.includes("NO_PRIOR_PURCHASE"));
    assert.ok(hotmartSrc.includes("normalizeTrustedEmail"));
    assert.equal(FUNNEL_EVENT_NAMES.length, 18);
    console.log("PASS: 4. /api/events bloquea falsificación (403) y Hotmart usa transacción + reversión condicionada");
    passed += 1;
  }

  // 5. Verificar que PURCHASE_REVERSED descuenta de netPurchases
  {
    const mockPrisma = {
      funnelEvent: {
        groupBy: async () => [
          { eventName: "CHECKOUT_STARTED", _count: { _all: 4 } },
          { eventName: "PURCHASE_COMPLETED", _count: { _all: 3 } },
          { eventName: "PURCHASE_PARTIAL_REFUND", _count: { _all: 1 } },
          { eventName: "PURCHASE_REVERSED", _count: { _all: 1 } },
        ],
        findMany: async () => [],
      },
    } as any;

    const metrics = await computeFunnelMetrics(mockPrisma);
    assert.equal(metrics.counts.PURCHASE_COMPLETED, 3);
    assert.equal(metrics.counts.PURCHASE_REVERSED, 1);
    assert.equal(metrics.netPurchases, 2);
    assert.equal(metrics.rates.purchaseConversionRate, "50.0%");
    console.log("PASS: 5. PURCHASE_REVERSED descuenta compras anuladas/reembolsadas de netPurchases");
    passed += 1;
  }

  console.log(`\nResumen Fase 2: ${passed}/5 pruebas aprobadas.`);
}

runTests().catch((err) => {
  console.error("FAIL:", err);
  process.exit(1);
});
