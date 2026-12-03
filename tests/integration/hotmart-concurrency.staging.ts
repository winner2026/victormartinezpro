/**
 * Prueba de concurrencia real contra PostgreSQL (Staging / Neon)
 * Uso: npx tsx tests/integration/hotmart-concurrency.staging.ts
 *
 * Requiere DATABASE_URL apuntando a staging/Neon con migraciones aplicadas.
 * Ejecuta múltiples iteraciones de los escenarios A y B con IDs únicos
 * y limpia exclusivamente los datos creados por esta ejecución.
 */
import "dotenv/config";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import { POST as hotmartWebhookPost } from "../../app/api/webhooks/hotmart/route";

const ITERATIONS = 3;

function buildWebhookRequest(payload: Record<string, unknown>, hottok: string) {
  return new NextRequest("http://localhost:3000/api/webhooks/hotmart", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-hotmart-hottok": hottok,
    },
    body: JSON.stringify(payload),
  });
}

async function main() {
  const prisma = new PrismaClient();
  const runId = Date.now();
  const hottok = process.env.HOTMART_HOTTOK || "";
  const createdEmails: string[] = [];
  const createdTxIds: string[] = [];
  const createdWebhookKeys: string[] = [];

  try {
    console.log(
      `Iniciando pruebas de concurrencia Hotmart (${ITERATIONS} iteraciones por escenario)...`
    );

    for (let iter = 1; iter <= ITERATIONS; iter++) {
      // =========================================================================
      // Escenario A: Dos webhooks simultáneos con el MISMO transactionId
      // =========================================================================
      {
        const emailA = `conc_a_${runId}_${iter}@staging.local`;
        const txA = `CONC_TX_A_${runId}_${iter}`;
        createdEmails.push(emailA);
        createdTxIds.push(txA);
        createdWebhookKeys.push(`hotmart:purchase:${txA}`);

        const payloadA = {
          event: "PURCHASE_APPROVED",
          data: {
            buyer: { email: emailA, name: `Concurrency A ${iter}` },
            product: { id: "sin-miedo-a-hablar", name: "Sin Miedo a Hablar" },
            purchase: {
              transaction: txA,
              price: { value: 29, currency_value: "USD" },
            },
          },
        };

        const [res1, res2] = await Promise.all([
          hotmartWebhookPost(buildWebhookRequest(payloadA, hottok)),
          hotmartWebhookPost(buildWebhookRequest(payloadA, hottok)),
        ]);

        assert.equal(res1.status, 200);
        assert.equal(res2.status, 200);

        const purchases = await prisma.purchase.findMany({
          where: { transactionId: txA },
        });
        assert.equal(purchases.length, 1, `Iter ${iter}: debe existir 1 Purchase`);

        const user = await prisma.user.findUnique({ where: { email: emailA } });
        assert.ok(user, `Iter ${iter}: debe existir el usuario comprador`);

        const entitlements = await prisma.productEntitlement.findMany({
          where: { userId: user.id, productId: "sin-miedo-a-hablar" },
        });
        assert.equal(entitlements.length, 1, `Iter ${iter}: debe existir 1 ProductEntitlement`);
        assert.equal(entitlements[0].status, "ACTIVE");

        const funnelEvents = await prisma.funnelEvent.findMany({
          where: { userId: user.id, eventName: "PURCHASE_COMPLETED" },
        });
        assert.equal(funnelEvents.length, 1, `Iter ${iter}: debe existir 1 PURCHASE_COMPLETED`);
      }

      // =========================================================================
      // Escenario B: Dos compras simultáneas DIFERENTES del mismo producto
      // + Escenario C: Reversión de una de ellas conservando acceso y nueva fuente
      // =========================================================================
      {
        const emailB = `conc_b_${runId}_${iter}@staging.local`;
        const txB1 = `CONC_TX_B1_${runId}_${iter}`;
        const txB2 = `CONC_TX_B2_${runId}_${iter}`;
        createdEmails.push(emailB);
        createdTxIds.push(txB1, txB2);
        createdWebhookKeys.push(
          `hotmart:purchase:${txB1}`,
          `hotmart:purchase:${txB2}`,
          `hotmart:reversal:${txB1}`
        );

        const userB = await prisma.user.create({
          data: { email: emailB, name: `Concurrency B ${iter}`, plan: "FREE" },
        });

        const makePayload = (tx: string) => ({
          event: "PURCHASE_APPROVED",
          data: {
            buyer: { email: emailB, name: `Concurrency B ${iter}` },
            product: { id: "sin-miedo-a-hablar", name: "Sin Miedo a Hablar" },
            purchase: {
              transaction: tx,
              price: { value: 29, currency_value: "USD" },
            },
          },
        });

        const [r1, r2] = await Promise.all([
          hotmartWebhookPost(buildWebhookRequest(makePayload(txB1), hottok)),
          hotmartWebhookPost(buildWebhookRequest(makePayload(txB2), hottok)),
        ]);
        assert.equal(r1.status, 200);
        assert.equal(r2.status, 200);

        const purchasesB = await prisma.purchase.findMany({
          where: { userId: userB.id, productId: "sin-miedo-a-hablar" },
        });
        assert.equal(purchasesB.length, 2, `Iter ${iter}: deben existir 2 Purchase`);

        const entitlementsB = await prisma.productEntitlement.findMany({
          where: { userId: userB.id, productId: "sin-miedo-a-hablar" },
        });
        assert.equal(entitlementsB.length, 1, `Iter ${iter}: debe existir 1 ProductEntitlement`);
        assert.equal(entitlementsB[0].status, "ACTIVE");
        assert.ok(
          purchasesB.some((p) => p.id === entitlementsB[0].sourcePurchaseId),
          `Iter ${iter}: sourcePurchaseId debe apuntar a una compra válida`
        );

        const reversalPayload = {
          event: "PURCHASE_REFUNDED",
          data: {
            buyer: { email: emailB, name: `Concurrency B ${iter}` },
            product: { id: "sin-miedo-a-hablar", name: "Sin Miedo a Hablar" },
            purchase: {
              transaction: txB1,
              price: { value: 29, currency_value: "USD" },
            },
          },
        };
        const revRes = await hotmartWebhookPost(
          buildWebhookRequest(reversalPayload, hottok)
        );
        assert.equal(revRes.status, 200);

        const purB2 = purchasesB.find((p) => p.transactionId === txB2)!;
        const entAfter = await prisma.productEntitlement.findUnique({
          where: {
            userId_productId: { userId: userB.id, productId: "sin-miedo-a-hablar" },
          },
        });
        assert.equal(entAfter?.status, "ACTIVE");
        assert.equal(entAfter?.sourcePurchaseId, purB2.id);
      }

      console.log(`PASS: Iteración ${iter}/${ITERATIONS} — Escenarios A, B y C`);
    }

    console.log("\nCONCURRENCY STAGING TEST: ALL ITERATIONS PASSED");
  } finally {
    const testUsers = await prisma.user
      .findMany({
        where: { email: { in: createdEmails } },
        select: { id: true },
      })
      .catch(() => []);
    const userIds = testUsers.map((u) => u.id);

    if (userIds.length > 0 && createdTxIds.length > 0) {
      // Solo revocar/eliminar entitlements cuya fuente pertenezca a transacciones de esta prueba
      await prisma.productEntitlement
        .deleteMany({
          where: {
            userId: { in: userIds },
            OR: [
              { sourcePurchase: { transactionId: { in: createdTxIds } } },
              { sourcePurchaseId: null },
            ],
          },
        })
        .catch(() => null);
      await prisma.funnelEvent
        .deleteMany({ where: { userId: { in: userIds } } })
        .catch(() => null);
    }
    if (createdTxIds.length > 0) {
      await prisma.purchase
        .deleteMany({ where: { transactionId: { in: createdTxIds } } })
        .catch(() => null);
    }
    if (createdWebhookKeys.length > 0) {
      await prisma.webhookEvent
        .deleteMany({ where: { eventId: { in: createdWebhookKeys } } })
        .catch(() => null);
    }
    if (userIds.length > 0) {
      await prisma.user
        .deleteMany({ where: { id: { in: userIds } } })
        .catch(() => null);
    }
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error("CONCURRENCY TEST FAILED:", err);
  process.exit(1);
});
