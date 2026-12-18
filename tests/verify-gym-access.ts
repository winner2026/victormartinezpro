import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import {
  evaluateStarterTrainingAccess,
  isPracticePathAllowedInEntregaA,
} from "../src/lib/commerce/starterAccessPolicy";
import middleware from "../middleware";

function createMockDb(options: {
  paddleSubscriptions?: Array<{
    userId: string;
    status: string;
    currentPeriodEnd?: Date | null;
    canceledAt?: Date | null;
    createdAt?: Date;
  }>;
}) {
  const subs = options.paddleSubscriptions ?? [];

  return {
    $queryRaw: async (strings: TemplateStringsArray, ...values: any[]) => {
      const sql = strings.join(" ");
      if (sql.includes("to_regclass('public.legacy_starter_grants')")) {
        return [{ tbl: null }];
      }
      if (sql.includes("FROM paddle_subscriptions")) {
        const userId = values[0];
        const matching = subs.filter((s) => s.userId === userId);
        return matching.map((s) => ({
          provider: "paddle",
          product_id: "voz-efectiva-starter",
          status: s.status,
          current_period_end: s.currentPeriodEnd ?? null,
        }));
      }
      return [];
    },
  };
}

async function run() {
  console.log("Running Entrega A Starter Gym & Practice access verification...");

  // 1. Unauthenticated / guest-1 -> UNAUTHENTICATED (401 / redirect /auth/signin)
  const dbEmpty = createMockDb({});
  const unauthNull = await evaluateStarterTrainingAccess(null, dbEmpty);
  assert.equal(unauthNull.allowed, false);
  if (!unauthNull.allowed) {
    assert.equal(unauthNull.reason, "UNAUTHENTICATED");
  }

  const unauthGuest = await evaluateStarterTrainingAccess("guest-1", dbEmpty);
  assert.equal(unauthGuest.allowed, false);
  if (!unauthGuest.allowed) {
    assert.equal(unauthGuest.reason, "UNAUTHENTICATED");
  }
  console.log("  [OK] 1. Unauthenticated & guest-1 rejected (UNAUTHENTICATED)");

  // 2. Authenticated FREE user -> NO_ACTIVE_STARTER (403 / redirect /starter)
  const freeAccess = await evaluateStarterTrainingAccess("user-free", dbEmpty);
  assert.equal(freeAccess.allowed, false);
  if (!freeAccess.allowed) {
    assert.equal(freeAccess.reason, "NO_ACTIVE_STARTER");
    assert.equal(freeAccess.status, "NONE");
  }
  console.log("  [OK] 2. Authenticated FREE user rejected (NO_ACTIVE_STARTER)");

  // 3. Authenticated active Starter -> allowed (200)
  const futurePeriod = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const pastDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
  const dbActive = createMockDb({
    paddleSubscriptions: [
      {
        userId: "user-active",
        status: "ACTIVE",
        currentPeriodEnd: futurePeriod,
        canceledAt: null,
        createdAt: pastDate,
      },
    ],
  });
  const activeAccess = await evaluateStarterTrainingAccess("user-active", dbActive);
  assert.equal(activeAccess.allowed, true);
  assert.equal(activeAccess.status, "ACTIVE");
  console.log("  [OK] 3. Active Starter user allowed");

  // 4. Scheduled cancellation within paid period -> allowed (200)
  const dbScheduledCancel = createMockDb({
    paddleSubscriptions: [
      {
        userId: "user-scheduled-cancel",
        status: "ACTIVE",
        currentPeriodEnd: futurePeriod,
        canceledAt: pastDate,
        createdAt: pastDate,
      },
    ],
  });
  const scheduledCancelAccess = await evaluateStarterTrainingAccess(
    "user-scheduled-cancel",
    dbScheduledCancel
  );
  assert.equal(scheduledCancelAccess.allowed, true);
  assert.equal(scheduledCancelAccess.status, "ACTIVE");
  console.log("  [OK] 4. Scheduled cancellation within paid period preserves access");

  // 5. Expired / canceled Starter -> NO_ACTIVE_STARTER (403)
  const dbExpired = createMockDb({
    paddleSubscriptions: [
      {
        userId: "user-canceled",
        status: "CANCELED",
        currentPeriodEnd: pastDate,
        canceledAt: pastDate,
        createdAt: pastDate,
      },
    ],
  });
  const canceledAccess = await evaluateStarterTrainingAccess(
    "user-canceled",
    dbExpired
  );
  assert.equal(canceledAccess.allowed, false);
  if (!canceledAccess.allowed) {
    assert.equal(canceledAccess.reason, "NO_ACTIVE_STARTER");
    assert.equal(canceledAccess.status, "EXPIRED_OR_REVOKED");
  }
  console.log("  [OK] 5. Canceled/expired Starter user rejected (EXPIRED_OR_REVOKED)");

  // 6. Individual /practice/* authorization in Entrega A
  assert.equal(isPracticePathAllowedInEntregaA("/practice/key-phrase"), true);
  assert.equal(isPracticePathAllowedInEntregaA("/practice/key-phrase/"), true);
  assert.equal(isPracticePathAllowedInEntregaA("/practice/pause"), false);
  assert.equal(isPracticePathAllowedInEntregaA("/practice/silence"), false);
  assert.equal(isPracticePathAllowedInEntregaA("/practice/breathing"), false);
  assert.equal(isPracticePathAllowedInEntregaA("/practice"), false);
  console.log("  [OK] 6. Individual /practice/* Entrega A allowlist verified");

  // 7. Middleware allowlist & /practice redirect on app host
  const makeReq = (path: string) =>
    new NextRequest(`https://app.victormartinezpro.com${path}`, {
      headers: { host: "app.victormartinezpro.com" },
    });

  for (const path of [
    "/gym",
    "/practice/key-phrase",
    "/api/training/plan",
    "/api/training/progress",
    "/",
    "/voz_efectiva",
    "/pricing",
    "/auth/signin",
    "/starter",
  ]) {
    const res = middleware(makeReq(path));
    assert.notEqual(res.status, 404, `Middleware must allow ${path}`);
  }

  const practicePassRes = middleware(makeReq("/practice/pause"));
  assert.notEqual(practicePassRes.status, 404, "Middleware must pass /practice/* to PracticeLayout");
  assert.equal(
    practicePassRes.headers.get("x-middleware-request-x-practice-path"),
    "/practice/pause",
    "Middleware must forward x-practice-path for per-exercise DB validation"
  );
  console.log("  [OK] 7. Middleware allowlist, FREE routes, and /practice/* header forwarding verified");

  console.log("ALL 7 ENTREGA A ACCESS CHECKS PASSED.");
}

run().catch((err) => {
  console.error("Verification failed:", err);
  process.exit(1);
});
