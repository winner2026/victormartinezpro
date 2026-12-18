import assert from "node:assert/strict";
import { prisma } from "../src/infrastructure/db/client";
import {
  evaluateStarterTrainingAccess,
  isPracticePathAllowedInEntregaA,
} from "../src/lib/commerce/starterAccessPolicy";

async function main() {
  const runId = Date.now();
  const freeUserId = `verify-free-${runId}`;
  const activeUserId = `verify-active-${runId}`;
  const canceledValidUserId = `verify-canceled-valid-${runId}`;
  const expiredUserId = `verify-expired-${runId}`;

  const starterPriceId =
    (process.env.PADDLE_STARTER_PRICE_IDS || process.env.PADDLE_PRICE_ID_STARTER || "")
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean)[0] || "pri_01kkq0g40e1p7e2g2x4q1m9w7s";
  process.env.PADDLE_STARTER_PRICE_IDS =
    process.env.PADDLE_STARTER_PRICE_IDS || starterPriceId;

  const futureEnd = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  const pastEnd = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);

  console.log("Verifying Entrega A Starter access against real Neon paddle-sandbox DB...");

  try {
    await prisma.user.createMany({
      data: [
        { id: freeUserId, email: `${freeUserId}@example.test`, plan: "FREE" },
        { id: activeUserId, email: `${activeUserId}@example.test`, plan: "STARTER" },
        { id: canceledValidUserId, email: `${canceledValidUserId}@example.test`, plan: "STARTER" },
        { id: expiredUserId, email: `${expiredUserId}@example.test`, plan: "FREE" },
      ],
    });

    await prisma.paddleCustomer.createMany({
      data: [
        { id: `ctm_${activeUserId}`, userId: activeUserId, email: `${activeUserId}@example.test` },
        { id: `ctm_${canceledValidUserId}`, userId: canceledValidUserId, email: `${canceledValidUserId}@example.test` },
        { id: `ctm_${expiredUserId}`, userId: expiredUserId, email: `${expiredUserId}@example.test` },
      ],
    });

    await prisma.paddleSubscription.createMany({
      data: [
        {
          id: `sub_${activeUserId}`,
          userId: activeUserId,
          customerId: `ctm_${activeUserId}`,
          priceId: starterPriceId,
          status: "ACTIVE",
          currentPeriodEnd: futureEnd,
          scheduledChangeAction: null,
        },
        {
          id: `sub_${canceledValidUserId}`,
          userId: canceledValidUserId,
          customerId: `ctm_${canceledValidUserId}`,
          priceId: starterPriceId,
          status: "ACTIVE",
          currentPeriodEnd: futureEnd,
          scheduledChangeAction: "cancel",
        },
        {
          id: `sub_${expiredUserId}`,
          userId: expiredUserId,
          customerId: `ctm_${expiredUserId}`,
          priceId: starterPriceId,
          status: "CANCELED",
          currentPeriodEnd: pastEnd,
          scheduledChangeAction: null,
        },
      ],
    });

    // 1. Unauthenticated
    const unauth = await evaluateStarterTrainingAccess(null, prisma);
    assert.equal(unauth.allowed, false);
    assert.equal(unauth.reason, "UNAUTHENTICATED");
    console.log("  [OK] Unauthenticated -> UNAUTHENTICATED");

    // 2. FREE user
    const free = await evaluateStarterTrainingAccess(freeUserId, prisma);
    assert.equal(free.allowed, false);
    assert.equal(free.reason, "NO_ACTIVE_STARTER");
    console.log("  [OK] FREE user (Neon DB) -> NO_ACTIVE_STARTER");

    // 3. Active Starter
    const active = await evaluateStarterTrainingAccess(activeUserId, prisma);
    assert.equal(active.allowed, true);
    assert.equal(active.status, "ACTIVE");
    console.log("  [OK] Active Starter (Neon DB) -> ACTIVE");

    // 4. Canceled Starter within paid period
    const canceledValid = await evaluateStarterTrainingAccess(canceledValidUserId, prisma);
    assert.equal(canceledValid.allowed, true);
    assert.equal(canceledValid.status, "ACTIVE");
    console.log("  [OK] Canceled Starter within paid period (Neon DB) -> ACTIVE");

    // 5. Expired Starter
    const expired = await evaluateStarterTrainingAccess(expiredUserId, prisma);
    assert.equal(expired.allowed, false);
    assert.equal(expired.reason, "NO_ACTIVE_STARTER");
    assert.equal(expired.status, "EXPIRED_OR_REVOKED");
    console.log("  [OK] Expired Starter (Neon DB) -> EXPIRED_OR_REVOKED");

    // 6. Practice path guard
    assert.equal(isPracticePathAllowedInEntregaA("/practice/key-phrase"), true);
    assert.equal(isPracticePathAllowedInEntregaA("/practice/pause"), false);
    console.log("  [OK] Practice path allowlist (/practice/key-phrase vs /practice/*)");

    console.log("ALL REAL NEON DB CHECKS PASSED.");
  } finally {
    await prisma.paddleSubscription.deleteMany({
      where: {
        userId: { in: [activeUserId, canceledValidUserId, expiredUserId] },
      },
    });
    await prisma.paddleCustomer.deleteMany({
      where: {
        userId: { in: [activeUserId, canceledValidUserId, expiredUserId] },
      },
    });
    await prisma.user.deleteMany({
      where: {
        id: { in: [freeUserId, activeUserId, canceledValidUserId, expiredUserId] },
      },
    });
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error("Neon DB verification failed:", err);
  process.exit(1);
});
