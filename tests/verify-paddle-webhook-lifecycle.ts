import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { NextRequest } from "next/server";

process.env.PADDLE_WEBHOOK_SECRET = "pdl_test_secret_1234567890";
process.env.PADDLE_STARTER_PRICE_IDS = "pri_starter_monthly_test";

function signPaddleBody(rawBody: string, secret: string, ts = Math.floor(Date.now() / 1000)): string {
  const h1 = crypto.createHmac("sha256", secret).update(`${ts}:${rawBody}`, "utf8").digest("hex");
  return `ts=${ts};h1=${h1}`;
}

function buildSqlFromPrismaTemplate(strings: TemplateStringsArray | string[], values: any[]) {
  let sql = "";
  const params: any[] = [];
  for (let i = 0; i < strings.length; i++) {
    sql += strings[i];
    if (i < values.length) {
      params.push(values[i]);
      sql += `$${params.length}`;
    }
  }
  return { sql, params };
}

async function main() {
  const db = new PGlite();
  await db.exec(`
    CREATE TABLE users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      plan TEXT NOT NULL DEFAULT 'FREE',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE usage (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE NOT NULL,
      fingerprint TEXT UNIQUE NOT NULL,
      plan_type TEXT NOT NULL DEFAULT 'FREE',
      total_analyses INT NOT NULL DEFAULT 0,
      monthly_analyses INT NOT NULL DEFAULT 0,
      month_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_analysis_at TIMESTAMPTZ
    );
    CREATE TABLE voice_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const migrationSql = fs.readFileSync(
    path.resolve("migrations/009_paddle_webhook_lifecycle.sql"),
    "utf8"
  );
  await db.exec(migrationSql);

  await db.query(`INSERT INTO users (id, email, plan) VALUES ($1, $2, 'FREE')`, [
    "user-1",
    "victor@example.com",
  ]);
  await db.query(`INSERT INTO users (id, email, plan) VALUES ($1, $2, 'FREE')`, [
    "user-2",
    "other@example.com",
  ]);
  await db.query(`INSERT INTO users (id, email, plan) VALUES ($1, $2, 'STARTER')`, [
    "user-legacy-starter",
    "legacy@example.com",
  ]);

  const { prisma } = await import("../src/infrastructure/db/client");

  // Patch prisma.$transaction in-memory to execute real PostgreSQL SQL via PGlite
  // Serialize transaction BEGIN/COMMIT on the single PGlite connection so Promise.all tests run cleanly
  let txQueue: Promise<any> = Promise.resolve();
  (prisma as any).$transaction = async (fn: (tx: any) => Promise<any>) => {
    const runTx = async () => {
    const tx = {
      $queryRaw: async (strings: TemplateStringsArray, ...values: any[]) => {
        const { sql, params } = buildSqlFromPrismaTemplate(strings, values);
        const res = await db.query(sql, params);
        return res.rows;
      },
      $executeRaw: async (strings: TemplateStringsArray, ...values: any[]) => {
        const { sql, params } = buildSqlFromPrismaTemplate(strings, values);
        const res = await db.query(sql, params);
        return res.affectedRows ?? 0;
      },
      $executeRawUnsafe: async (sql: string) => {
        await db.exec(sql);
        return 0;
      },
      user: {
        findUnique: async ({ where }: any) => {
          if (where.id) {
            const res = await db.query<{ id: string; email: string; plan: string }>(
              `SELECT id, email, plan FROM users WHERE id = $1 LIMIT 1`,
              [where.id]
            );
            return res.rows[0] ?? null;
          }
          if (where.email) {
            const res = await db.query<{ id: string; email: string; plan: string }>(
              `SELECT id, email, plan FROM users WHERE email = $1 LIMIT 1`,
              [where.email]
            );
            return res.rows[0] ?? null;
          }
          return null;
        },
        update: async ({ where, data }: any) => {
          await db.query(`UPDATE users SET plan = $1, updated_at = NOW() WHERE id = $2`, [
            data.plan,
            where.id,
          ]);
          return { id: where.id, plan: data.plan };
        },
      },
      usage: {
        findUnique: async ({ where }: any) => {
          const res = await db.query<any>(`SELECT * FROM usage WHERE user_id = $1 LIMIT 1`, [where.userId]);
          const row = res.rows[0];
          if (!row) return null;
          return {
            id: row.id,
            userId: row.user_id,
            fingerprint: row.fingerprint,
            planType: row.plan_type,
            totalAnalyses: row.total_analyses,
            monthlyAnalyses: row.monthly_analyses,
            monthStart: row.month_start,
            lastAnalysisAt: row.last_analysis_at,
          };
        },
        create: async ({ data }: any) => {
          const id = crypto.randomUUID();
          await db.query(
            `INSERT INTO usage (id, user_id, fingerprint, plan_type, total_analyses, monthly_analyses, month_start, last_analysis_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [
              id,
              data.userId,
              data.fingerprint,
              data.planType,
              data.totalAnalyses,
              data.monthlyAnalyses,
              data.monthStart,
              data.lastAnalysisAt,
            ]
          );
          return { id, ...data };
        },
        update: async ({ where, data }: any) => {
          await db.query(
            `UPDATE usage SET plan_type = $1, total_analyses = $2, monthly_analyses = $3, month_start = $4, last_analysis_at = $5 WHERE user_id = $6`,
            [
              data.planType,
              data.totalAnalyses,
              data.monthlyAnalyses,
              data.monthStart,
              data.lastAnalysisAt,
              where.userId,
            ]
          );
          return data;
        },
      },
      voiceSession: {
        count: async ({ where }: any) => {
          const res = await db.query<{ cnt: string }>(
            `SELECT COUNT(*)::text AS cnt FROM voice_sessions WHERE user_id = $1`,
            [where.userId]
          );
          return Number(res.rows[0]?.cnt || 0);
        },
      },
    };

    await db.exec("BEGIN");
    try {
      const result = await fn(tx);
      await db.exec("COMMIT");
      return result;
    } catch (err) {
      await db.exec("ROLLBACK");
      throw err;
    }
    };
    const next = txQueue.then(runTx, runTx);
    txQueue = next.catch(() => {});
    return next;
  };

  const { POST } = await import("../app/api/webhooks/paddle/route");
  const { reserveAnalysisSlot } = await import("../src/lib/usage/checkUsage");

  async function sendEvent(payload: Record<string, any>) {
    const rawBody = JSON.stringify(payload);
    const req = new NextRequest("http://localhost:3000/api/webhooks/paddle", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "paddle-signature": signPaddleBody(rawBody, process.env.PADDLE_WEBHOOK_SECRET!),
      },
      body: rawBody,
    });
    const res = await POST(req);
    const json = await res.json();
    return { status: res.status, json };
  }

  // 1. transaction.completed alone must NOT activate STARTER
  const txCompleted = await sendEvent({
    event_id: "evt_tx_completed_only",
    event_type: "transaction.completed",
    occurred_at: "2026-12-05T10:00:00Z",
    data: {
      id: "txn_1",
      customer_id: "ctm_2",
      custom_data: { userId: "user-2" },
      items: [{ price: { id: "pri_starter_monthly_test" } }],
    },
  });
  assert.equal(txCompleted.status, 200);
  assert.equal(txCompleted.json.status, "processed");
  assert.equal((await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-2'`)).rows[0].plan, "FREE");
  console.log("1) transaction.completed alone does NOT activate STARTER: OK");

  // 2. transaction.payment_failed, transaction.past_due, transaction.canceled must NOT grant access
  for (const evType of ["transaction.payment_failed", "transaction.past_due", "transaction.canceled"] as const) {
    const res = await sendEvent({
      event_id: `evt_${evType}`,
      event_type: evType,
      occurred_at: "2026-12-05T10:01:00Z",
      data: {
        id: `txn_${evType}`,
        customer_id: "ctm_2",
        custom_data: { userId: "user-2" },
        items: [{ price: { id: "pri_starter_monthly_test" } }],
      },
    });
    assert.equal(res.status, 200);
    assert.equal(res.json.status, "processed");
    assert.equal((await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-2'`)).rows[0].plan, "FREE");
  }
  console.log("2) transaction.payment_failed / past_due / canceled do NOT grant access: OK");

  // 3. Mismatched custom_data.userId + different email must NOT fall back to another user's account
  const mismatchSub = await sendEvent({
    event_id: "evt_mismatch_email",
    event_type: "subscription.created",
    occurred_at: "2026-12-05T10:02:00Z",
    data: {
      id: "sub_mismatch",
      customer_id: "ctm_mismatch",
      status: "active",
      email: "other@example.com", // belongs to user-2, NOT user-1
      custom_data: { userId: "user-1" },
      items: [{ price: { id: "pri_starter_monthly_test", product_id: "pro_1" } }],
    },
  });
  assert.equal(mismatchSub.status, 200);
  const custMismatch = await db.query<{ user_id: string | null }>(
    `SELECT user_id FROM paddle_customers WHERE id = 'ctm_mismatch'`
  );
  assert.equal(custMismatch.rows[0].user_id, null);
  assert.equal((await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-1'`)).rows[0].plan, "FREE");
  assert.equal((await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-2'`)).rows[0].plan, "FREE");
  console.log("3) Mismatched userId/email never falls back to another account: OK");

  // 4. customer.created must NEVER modify users.plan even if an active subscription exists
  await db.query(
    `INSERT INTO paddle_customers (id, user_id, email) VALUES ('ctm_cust_only', NULL, 'other@example.com')`
  );
  await db.query(
    `INSERT INTO paddle_subscriptions (id, user_id, customer_id, status, price_id)
     VALUES ('sub_cust_only', NULL, 'ctm_cust_only', 'ACTIVE', 'pri_starter_monthly_test')`
  );
  const custEvent = await sendEvent({
    event_id: "evt_customer_created_no_plan",
    event_type: "customer.created",
    occurred_at: "2026-12-05T10:03:00Z",
    data: {
      id: "ctm_cust_only",
      email: "other@example.com",
      custom_data: { userId: "user-2" },
    },
  });
  assert.equal(custEvent.status, 200);
  assert.equal((await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-2'`)).rows[0].plan, "FREE");
  console.log("4) customer.created does NOT modify users.plan: OK");

  // 5. subscription.created activates STARTER when price & account match
  const subCreated = await sendEvent({
    event_id: "evt_sub_created_1",
    event_type: "subscription.created",
    occurred_at: "2026-12-05T10:05:00Z",
    data: {
      id: "sub_1",
      customer_id: "ctm_1",
      status: "active",
      custom_data: { userId: "user-1" },
      items: [{ price: { id: "pri_starter_monthly_test", product_id: "pro_1" } }],
      current_billing_period: {
        starts_at: "2026-12-05T10:05:00Z",
        ends_at: "2027-01-05T10:05:00Z",
      },
    },
  });
  assert.equal(subCreated.status, 200);
  assert.equal((await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-1'`)).rows[0].plan, "STARTER");
  console.log("5) subscription.created activates STARTER: OK");

  // 6. Scheduled cancellation (status=active + scheduled_change.action='cancel') retains STARTER
  const schedCancel = await sendEvent({
    event_id: "evt_sub_sched_cancel",
    event_type: "subscription.updated",
    occurred_at: "2026-12-05T10:06:00Z",
    data: {
      id: "sub_1",
      customer_id: "ctm_1",
      status: "active",
      scheduled_change: { action: "cancel" },
      custom_data: { userId: "user-1" },
      items: [{ price: { id: "pri_starter_monthly_test", product_id: "pro_1" } }],
      current_billing_period: {
        starts_at: "2026-12-05T10:05:00Z",
        ends_at: "2027-01-05T10:05:00Z",
      },
    },
  });
  assert.equal(schedCancel.status, 200);
  assert.equal((await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-1'`)).rows[0].plan, "STARTER");
  console.log("6) Scheduled cancellation retains STARTER until effective cancel: OK");

  // 7. subscription.paused revokes STARTER -> FREE
  const subPaused = await sendEvent({
    event_id: "evt_sub_paused_1",
    event_type: "subscription.paused",
    occurred_at: "2026-12-05T10:07:00Z",
    data: {
      id: "sub_1",
      customer_id: "ctm_1",
      status: "paused",
      custom_data: { userId: "user-1" },
      items: [{ price: { id: "pri_starter_monthly_test", product_id: "pro_1" } }],
    },
  });
  assert.equal(subPaused.status, 200);
  assert.equal((await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-1'`)).rows[0].plan, "FREE");
  console.log("7) subscription.paused revokes STARTER -> FREE: OK");

  // 8. Re-activate then subscription.canceled revokes STARTER -> FREE
  await sendEvent({
    event_id: "evt_sub_resumed_1",
    event_type: "subscription.resumed",
    occurred_at: "2026-12-05T10:08:00Z",
    data: {
      id: "sub_1",
      customer_id: "ctm_1",
      status: "active",
      custom_data: { userId: "user-1" },
      items: [{ price: { id: "pri_starter_monthly_test", product_id: "pro_1" } }],
      current_billing_period: {
        starts_at: "2026-12-05T10:05:00Z",
        ends_at: "2027-01-05T10:05:00Z",
      },
    },
  });
  assert.equal((await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-1'`)).rows[0].plan, "STARTER");

  const subCanceled = await sendEvent({
    event_id: "evt_sub_canceled_1",
    event_type: "subscription.canceled",
    occurred_at: "2026-12-05T10:10:00Z",
    data: {
      id: "sub_1",
      customer_id: "ctm_1",
      status: "canceled",
      custom_data: { userId: "user-1" },
      items: [{ price: { id: "pri_starter_monthly_test", product_id: "pro_1" } }],
    },
  });
  assert.equal(subCanceled.status, 200);
  assert.equal((await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-1'`)).rows[0].plan, "FREE");
  console.log("8) subscription.canceled revokes STARTER -> FREE: OK");

  // 9. Duplicate event_id returns duplicate without side effects
  const dup = await sendEvent({
    event_id: "evt_sub_canceled_1",
    event_type: "subscription.canceled",
    occurred_at: "2026-12-05T10:10:00Z",
    data: { id: "sub_1", customer_id: "ctm_1", status: "canceled" },
  });
  assert.equal(dup.status, 200);
  assert.equal(dup.json.status, "duplicate");
  console.log("9) Duplicate event_id returns duplicate without side effects: OK");

  // 10. Out-of-order older event ignored
  const outOfOrder = await sendEvent({
    event_id: "evt_sub_old_active",
    event_type: "subscription.updated",
    occurred_at: "2026-12-05T10:09:00Z",
    data: {
      id: "sub_1",
      customer_id: "ctm_1",
      status: "active",
      custom_data: { userId: "user-1" },
      items: [{ price: { id: "pri_starter_monthly_test", product_id: "pro_1" } }],
    },
  });
  assert.equal(outOfOrder.status, 200);
  assert.equal(outOfOrder.json.status, "ignored");
  assert.equal((await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-1'`)).rows[0].plan, "FREE");
  console.log("10) Out-of-order older event ignored, state remains FREE: OK");

  // 11. reserveAnalysisSlot(): historical users.plan='STARTER' without valid Paddle subscription is downgraded to FREE
  const legacyRes = await reserveAnalysisSlot("user-legacy-starter");
  assert.equal(legacyRes.allowed, true);
  assert.equal(legacyRes.planType, "FREE");
  assert.equal(legacyRes.maxAllowed, 3);
  console.log("11) reserveAnalysisSlot() rejects historical STARTER without valid subscription (uses FREE max=3): OK");

  // 12. Identity conflict: customer already linked to user-1 receives subscription for user-2 -> ignored, no plan change
  const conflictSub = await sendEvent({
    event_id: "evt_identity_conflict_12",
    event_type: "subscription.created",
    occurred_at: "2026-12-05T10:15:00Z",
    data: {
      id: "sub_conflict_12",
      customer_id: "ctm_1", // already linked to user-1
      status: "active",
      email: "other@example.com", // matches user-2
      custom_data: { userId: "user-2" },
      items: [{ price: { id: "pri_starter_monthly_test", product_id: "pro_1" } }],
    },
  });
  assert.equal(conflictSub.status, 200);
  assert.equal(conflictSub.json.status, "ignored");
  const conflictSubRows = await db.query(`SELECT id FROM paddle_subscriptions WHERE id = 'sub_conflict_12'`);
  assert.equal(conflictSubRows.rows.length, 0);
  const conflictEvt12 = await db.query<{ status: string; error_message: string | null }>(
    `SELECT status, error_message FROM paddle_webhook_events WHERE event_id = 'evt_identity_conflict_12'`
  );
  assert.equal(conflictEvt12.rows[0].status, "ignored");
  assert.equal(conflictEvt12.rows[0].error_message, "IDENTITY_CONFLICT_CUSTOMER_USER_MISMATCH");
  assert.equal((await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-1'`)).rows[0].plan, "FREE");
  assert.equal((await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-2'`)).rows[0].plan, "FREE");
  console.log("12) Identity conflict on subscription.created ignored + audited without modifying plans: OK");

  // 13. Identity conflict on customer.updated: customer linked to user-1, event for user-2 -> does NOT link pending subscriptions
  await db.query(
    `INSERT INTO paddle_subscriptions (id, user_id, customer_id, status, price_id)
     VALUES ('sub_pending_13', NULL, 'ctm_1', 'ACTIVE', 'pri_starter_monthly_test')`
  );
  const conflictCust = await sendEvent({
    event_id: "evt_identity_conflict_customer_13",
    event_type: "customer.updated",
    occurred_at: "2026-12-05T10:16:00Z",
    data: {
      id: "ctm_1",
      email: "other@example.com",
      custom_data: { userId: "user-2" },
    },
  });
  assert.equal(conflictCust.status, 200);
  assert.equal(conflictCust.json.status, "ignored");
  const pending13 = await db.query<{ user_id: string | null }>(
    `SELECT user_id FROM paddle_subscriptions WHERE id = 'sub_pending_13'`
  );
  assert.equal(pending13.rows[0].user_id, null);
  const conflictEvt13 = await db.query<{ status: string; error_message: string | null }>(
    `SELECT status, error_message FROM paddle_webhook_events WHERE event_id = 'evt_identity_conflict_customer_13'`
  );
  assert.equal(conflictEvt13.rows[0].status, "ignored");
  assert.equal(conflictEvt13.rows[0].error_message, "IDENTITY_CONFLICT_CUSTOMER_USER_MISMATCH");
  assert.equal((await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-1'`)).rows[0].plan, "FREE");
  assert.equal((await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-2'`)).rows[0].plan, "FREE");
  console.log("13) Identity conflict on customer.updated ignored, pending subscriptions stay unlinked: OK");

  // 14. Identity conflict on transaction.completed: customer linked to user-1, event for user-2 -> ignored, sub_1 unchanged
  const conflictTx = await sendEvent({
    event_id: "evt_identity_conflict_tx_14",
    event_type: "transaction.completed",
    occurred_at: "2026-12-05T10:17:00Z",
    data: {
      id: "txn_conflict_14",
      customer_id: "ctm_1",
      subscription_id: "sub_1",
      email: "other@example.com",
      custom_data: { userId: "user-2" },
      items: [{ price: { id: "pri_starter_monthly_test" } }],
    },
  });
  assert.equal(conflictTx.status, 200);
  assert.equal(conflictTx.json.status, "ignored");
  const sub1AfterTxConflict = await db.query<{ user_id: string | null; last_transaction_id: string | null }>(
    `SELECT user_id, last_transaction_id FROM paddle_subscriptions WHERE id = 'sub_1'`
  );
  assert.equal(sub1AfterTxConflict.rows[0].user_id, "user-1");
  assert.notEqual(sub1AfterTxConflict.rows[0].last_transaction_id, "txn_conflict_14");
  const conflictEvt14 = await db.query<{ status: string; error_message: string | null }>(
    `SELECT status, error_message FROM paddle_webhook_events WHERE event_id = 'evt_identity_conflict_tx_14'`
  );
  assert.equal(conflictEvt14.rows[0].status, "ignored");
  assert.equal(conflictEvt14.rows[0].error_message, "IDENTITY_CONFLICT_CUSTOMER_USER_MISMATCH");
  assert.equal((await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-1'`)).rows[0].plan, "FREE");
  assert.equal((await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-2'`)).rows[0].plan, "FREE");
  console.log("14) Identity conflict on transaction.completed ignored, sub_1 preserved: OK");

  // 15. Concurrent creation race: two simultaneous subscription.created events for new customer ctm_concurrent_15 (user-1 vs user-2)
  const [raceResA, raceResB] = await Promise.all([
    sendEvent({
      event_id: "evt_race_a_15",
      event_type: "subscription.created",
      occurred_at: "2026-12-05T10:20:00Z",
      data: {
        id: "sub_race_a_15",
        customer_id: "ctm_concurrent_15",
        status: "active",
        email: "victor@example.com",
        custom_data: { userId: "user-1" },
        items: [{ price: { id: "pri_starter_monthly_test", product_id: "pro_1" } }],
      },
    }),
    sendEvent({
      event_id: "evt_race_b_15",
      event_type: "subscription.created",
      occurred_at: "2026-12-05T10:20:01Z",
      data: {
        id: "sub_race_b_15",
        customer_id: "ctm_concurrent_15",
        status: "active",
        email: "other@example.com",
        custom_data: { userId: "user-2" },
        items: [{ price: { id: "pri_starter_monthly_test", product_id: "pro_1" } }],
      },
    }),
  ]);
  assert.equal(raceResA.status, 200);
  assert.equal(raceResB.status, 200);
  assert.equal(raceResA.json.status, "processed");
  assert.equal(raceResB.json.status, "ignored");
  const raceCust = await db.query<{ user_id: string | null }>(
    `SELECT user_id FROM paddle_customers WHERE id = 'ctm_concurrent_15'`
  );
  assert.equal(raceCust.rows[0].user_id, "user-1");
  const raceEvtB = await db.query<{ status: string; error_message: string | null }>(
    `SELECT status, error_message FROM paddle_webhook_events WHERE event_id = 'evt_race_b_15'`
  );
  assert.equal(raceEvtB.rows[0].status, "ignored");
  assert.equal(raceEvtB.rows[0].error_message, "IDENTITY_CONFLICT_CUSTOMER_USER_MISMATCH");
  assert.equal((await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-1'`)).rows[0].plan, "STARTER");
  assert.equal((await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-2'`)).rows[0].plan, "FREE");
  console.log("15) Concurrent creation race: only user-1 bound & STARTER, user-2 ignored & FREE: OK");

  await db.close();
}

main().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
