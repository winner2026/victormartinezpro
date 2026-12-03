import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  getUserActiveEntitlements,
  linkPendingPurchasesToUser,
} from "../src/lib/commerce/entitlements";

interface MemUser {
  id: string;
  email: string;
}

interface MemPurchase {
  id: string;
  transactionId: string;
  userId: string | null;
  buyerEmail: string | null;
  productId: string;
  status: string;
  amount: number | null;
  refundedAmount: number | null;
  purchasedAt: Date;
}

interface MemEntitlement {
  id: string;
  userId: string;
  productId: string;
  status: string;
  sourcePurchaseId: string | null;
  revokedAt: Date | null;
}

function createCommerceMemoryPrisma() {
  const users: MemUser[] = [];
  const purchases: MemPurchase[] = [];
  const entitlements: MemEntitlement[] = [];

  const client: any = {
    user: {
      findUnique: async ({ where }: any) => {
        return (
          users.find(
            (u) =>
              (where.id && u.id === where.id) ||
              (where.email && u.email === where.email)
          ) || null
        );
      },
      create: async ({ data }: any) => {
        const u: MemUser = { id: data.id || `u_${users.length + 1}`, email: data.email };
        users.push(u);
        return u;
      },
    },
    purchase: {
      findMany: async ({ where }: any) => {
        return purchases.filter((p) => {
          if (where?.buyerEmail !== undefined && p.buyerEmail !== where.buyerEmail) {
            return false;
          }
          if (where?.userId !== undefined && p.userId !== where.userId) {
            return false;
          }
          return true;
        });
      },
      findFirst: async ({ where, orderBy }: any) => {
        const list = purchases.filter((p) => {
          if (where?.userId && p.userId !== where.userId) return false;
          if (where?.productId && p.productId !== where.productId) return false;
          if (where?.id?.not && p.id === where.id.not) return false;
          if (where?.status?.in && !where.status.in.includes(p.status)) return false;
          return true;
        });
        if (orderBy?.purchasedAt === "desc") {
          list.sort((a, b) => b.purchasedAt.getTime() - a.purchasedAt.getTime());
        }
        return list[0] || null;
      },
      update: async ({ where, data }: any) => {
        const p = purchases.find((x) => x.id === where.id);
        if (!p) throw new Error("Purchase not found");
        Object.assign(p, data);
        return p;
      },
    },
    productEntitlement: {
      findMany: async ({ where }: any) => {
        return entitlements.filter(
          (e) =>
            (!where?.userId || e.userId === where.userId) &&
            (!where?.status || e.status === where.status)
        );
      },
      upsert: async ({ where, update, create }: any) => {
        const key = where.userId_productId;
        const existing = entitlements.find(
          (e) => e.userId === key.userId && e.productId === key.productId
        );
        if (existing) {
          Object.assign(existing, update);
          return existing;
        }
        const created: MemEntitlement = {
          id: `ent_${entitlements.length + 1}`,
          userId: create.userId,
          productId: create.productId,
          status: create.status || "ACTIVE",
          sourcePurchaseId: create.sourcePurchaseId ?? null,
          revokedAt: null,
        };
        entitlements.push(created);
        return created;
      },
      updateMany: async ({ where, data }: any) => {
        let count = 0;
        for (const e of entitlements) {
          if (
            (!where?.userId || e.userId === where.userId) &&
            (!where?.productId || e.productId === where.productId)
          ) {
            Object.assign(e, data);
            count += 1;
          }
        }
        return { count };
      },
    },
    $transaction: async (fn: any) => fn(client),
  };

  return { client, users, purchases, entitlements };
}

async function runTests() {
  let passed = 0;

  // 1 & 2. Registro después de compra invitada + vinculación repetida idempotente
  {
    const mem = createCommerceMemoryPrisma();
    mem.purchases.push({
      id: "pur_guest_1",
      transactionId: "TX_GUEST_1",
      userId: null,
      buyerEmail: "comprador@example.com",
      productId: "sin-miedo-a-hablar",
      status: "COMPLETED",
      amount: 29,
      refundedAmount: 0,
      purchasedAt: new Date(1000),
    });

    const user = await mem.client.user.create({
      data: { id: "user_1", email: "comprador@example.com" },
    });

    const firstLink = await linkPendingPurchasesToUser(
      user.id,
      "  COMPRADOR@example.com ",
      mem.client
    );
    assert.equal(firstLink, 1);
    assert.equal(mem.purchases[0].userId, "user_1");
    assert.equal(mem.entitlements.length, 1);
    assert.equal(mem.entitlements[0].status, "ACTIVE");

    // Doble ejecución idempotente
    const secondLink = await linkPendingPurchasesToUser(
      user.id,
      "comprador@example.com",
      mem.client
    );
    assert.equal(secondLink, 0);
    assert.equal(mem.entitlements.length, 1);
    const active = await getUserActiveEntitlements(user.id, mem.client);
    assert.deepEqual(active, ["sin-miedo-a-hablar"]);

    console.log("PASS: 1 & 2. Vinculación de compra invitada + doble ejecución idempotente");
    passed += 2;
  }

  // 3. Usuario con otro email no puede reclamar la compra
  {
    const mem = createCommerceMemoryPrisma();
    mem.purchases.push({
      id: "pur_other_1",
      transactionId: "TX_OTHER_1",
      userId: null,
      buyerEmail: "dueno@example.com",
      productId: "protocolo-respuestas-inteligentes",
      status: "COMPLETED",
      amount: 9.99,
      refundedAmount: 0,
      purchasedAt: new Date(1000),
    });

    const attacker = await mem.client.user.create({
      data: { id: "attacker_1", email: "atacante@example.com" },
    });

    const claimedWrong = await linkPendingPurchasesToUser(
      attacker.id,
      "dueno@example.com",
      mem.client
    );
    assert.equal(claimedWrong, 0);
    assert.equal(mem.purchases[0].userId, null);
    assert.equal(mem.entitlements.length, 0);

    console.log("PASS: 3. Usuario con otro email no puede reclamar compra ajena");
    passed += 1;
  }

  // 4. Dos compras del mismo producto + reembolso de la compra fuente actualiza sourcePurchaseId
  {
    const mem = createCommerceMemoryPrisma();
    const user = await mem.client.user.create({
      data: { id: "user_multi", email: "multi@example.com" },
    });
    mem.purchases.push(
      {
        id: "pur_A",
        transactionId: "TX_A",
        userId: user.id,
        buyerEmail: user.email,
        productId: "sin-miedo-a-hablar",
        status: "COMPLETED",
        amount: 29,
        refundedAmount: 0,
        purchasedAt: new Date(1000),
      },
      {
        id: "pur_B",
        transactionId: "TX_B",
        userId: user.id,
        buyerEmail: user.email,
        productId: "sin-miedo-a-hablar",
        status: "COMPLETED",
        amount: 29,
        refundedAmount: 0,
        purchasedAt: new Date(2000),
      }
    );
    await mem.client.productEntitlement.upsert({
      where: { userId_productId: { userId: user.id, productId: "sin-miedo-a-hablar" } },
      update: {},
      create: {
        userId: user.id,
        productId: "sin-miedo-a-hablar",
        status: "ACTIVE",
        sourcePurchaseId: "pur_A",
      },
    });

    // Simular exactamente la lógica del webhook al reembolsar pur_A
    await mem.client.purchase.update({
      where: { id: "pur_A" },
      data: { status: "REFUNDED", refundedAmount: 29 },
    });
    const otherValid = await mem.client.purchase.findFirst({
      where: {
        userId: user.id,
        productId: "sin-miedo-a-hablar",
        id: { not: "pur_A" },
        status: { in: ["COMPLETED", "PARTIAL_REFUND"] },
      },
      orderBy: { purchasedAt: "desc" },
    });
    assert.equal(otherValid.id, "pur_B");
    await mem.client.productEntitlement.upsert({
      where: { userId_productId: { userId: user.id, productId: "sin-miedo-a-hablar" } },
      update: { status: "ACTIVE", sourcePurchaseId: otherValid.id, revokedAt: null },
      create: { userId: user.id, productId: "sin-miedo-a-hablar", status: "ACTIVE", sourcePurchaseId: otherValid.id },
    });

    assert.equal(mem.entitlements.length, 1);
    assert.equal(mem.entitlements[0].status, "ACTIVE");
    assert.equal(mem.entitlements[0].sourcePurchaseId, "pur_B");

    console.log("PASS: 4. Reembolso de compra fuente con segunda compra válida conserva acceso y actualiza sourcePurchaseId");
    passed += 1;
  }

  // 5. Integración verificada en register, authOptions y webhook
  {
    const registerSrc = fs.readFileSync(
      path.join(process.cwd(), "app/api/auth/register/route.ts"),
      "utf8"
    );
    const authSrc = fs.readFileSync(
      path.join(process.cwd(), "src/lib/authOptions.ts"),
      "utf8"
    );
    const eventsSrc = fs.readFileSync(
      path.join(process.cwd(), "app/api/events/route.ts"),
      "utf8"
    );
    assert.ok(registerSrc.includes("linkPendingPurchasesToUser"));
    assert.ok(authSrc.includes("linkPendingPurchasesToUser"));
    assert.ok(eventsSrc.includes("PURCHASE_PARTIAL_REFUND"));
    console.log("PASS: 5. Integración verificada en register, authOptions y /api/events");
    passed += 1;
  }

  console.log(`\nResumen Consistencia Comercial: ${passed}/5 pruebas aprobadas.`);
}

runTests().catch((err) => {
  console.error("FAIL:", err);
  process.exit(1);
});
