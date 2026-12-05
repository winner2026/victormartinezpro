import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { NextRequest } from "next/server";

// Set test env before importing route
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

  const { prisma } = await import("../src/infrastructure/db/client");

  // Patch prisma.$transaction in-memory to execute real PostgreSQL SQL via PGlite
  (prisma as any).$transaction = async (fn: (tx: any) => Promise<any>) => {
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

  const { POST } = await import("../app/api/webhooks/paddle/route");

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
  const u2AfterCompleted = await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-2'`);
  assert.equal(u2AfterCompleted.rows[0].plan, "FREE");
  console.log("1) transaction.completed alone does NOT activate STARTER: OK");

  // 2. transaction.payment_failed must NOT grant access
  const txFailed = await sendEvent({
    event_id: "evt_tx_failed",
    event_type: "transaction.payment_failed",
    occurred_at: "2026-12-05T10:01:00Z",
    data: {
      id: "txn_2",
      customer_id: "ctm_2",
      custom_data: { userId: "user-2" },
      items: [{ price: { id: "pri_starter_monthly_test" } }],
    },
  });
  assert.equal(txFailed.status, 200);
  assert.equal(txFailed.json.status, "processed");
  const u2AfterFailed = await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-2'`);
  assert.equal(u2AfterFailed.rows[0].plan, "FREE");
  console.log("2) transaction.payment_failed does NOT grant access: OK");

  // 3. subscription.created activates STARTER when price & account match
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
  assert.equal(subCreated.json.status, "processed");
  const u1AfterSub = await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-1'`);
  assert.equal(u1AfterSub.rows[0].plan, "STARTER");
  console.log("3) subscription.created activates STARTER: OK");

  // 4. Duplicate event_id produces no duplicate effects
  const dup = await sendEvent({
    event_id: "evt_sub_created_1",
    event_type: "subscription.created",
    occurred_at: "2026-12-05T10:05:00Z",
    data: { id: "sub_1", customer_id: "ctm_1", status: "active" },
  });
  assert.equal(dup.status, 200);
  assert.equal(dup.json.status, "duplicate");
  console.log("4) Duplicate event_id returns duplicate without side effects: OK");

  // 5. subscription.canceled revokes STARTER back to FREE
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
  assert.equal(subCanceled.json.status, "processed");
  const u1AfterCancel = await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-1'`);
  assert.equal(u1AfterCancel.rows[0].plan, "FREE");
  console.log("5) subscription.canceled revokes STARTER -> FREE: OK");

  // 6. Out-of-order older event does NOT overwrite newer canceled state
  const outOfOrder = await sendEvent({
    event_id: "evt_sub_old_active",
    event_type: "subscription.updated",
    occurred_at: "2026-12-05T10:06:00Z", // older than 10:10:00Z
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
  const u1AfterOld = await db.query<{ plan: string }>(`SELECT plan FROM users WHERE id = 'user-1'`);
  assert.equal(u1AfterOld.rows[0].plan, "FREE");
  console.log("6) Out-of-order older event ignored, state remains FREE: OK");

  await db.close();
}

main().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
