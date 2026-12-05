-- Migración 008: Tabla dedicada para suscripciones recurrentes VOZ EFECTIVA STARTER (Paddle)
-- Separa completamente las suscripciones Paddle de las compras individuales de cursos (Hotmart).

CREATE TABLE IF NOT EXISTS "starter_subscriptions" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "provider" TEXT NOT NULL DEFAULT 'paddle',
  "product_id" TEXT NOT NULL DEFAULT 'voz-efectiva-starter',
  "paddle_product_id" TEXT,
  "paddle_subscription_id" TEXT,
  "status" TEXT NOT NULL CHECK ("status" IN (
    'ACTIVE',
    'TRIALING',
    'PAST_DUE',
    'CANCELED_AT_PERIOD_END',
    'EXPIRED',
    'REVOKED'
  )),
  "current_period_start" TIMESTAMPTZ,
  "current_period_end" TIMESTAMPTZ,
  "last_transaction_id" TEXT,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT "starter_subscriptions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "starter_subscriptions_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id")
    ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "starter_subscriptions_user_id_product_id_key"
  ON "starter_subscriptions"("user_id", "product_id");

CREATE UNIQUE INDEX IF NOT EXISTS "starter_subscriptions_paddle_subscription_id_key"
  ON "starter_subscriptions"("paddle_subscription_id")
  WHERE "paddle_subscription_id" IS NOT NULL;

CREATE INDEX IF NOT EXISTS "starter_subscriptions_user_status_period_idx"
  ON "starter_subscriptions"("user_id", "status", "current_period_end");
