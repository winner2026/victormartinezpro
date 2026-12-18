-- CreateTable
CREATE TABLE "paddle_customers" (
    "id" TEXT NOT NULL,
    "user_id" TEXT,
    "email" TEXT,
    "name" TEXT,
    "raw_status" TEXT,
    "last_event_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "paddle_customers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "paddle_subscriptions" (
    "id" TEXT NOT NULL,
    "user_id" TEXT,
    "customer_id" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "price_id" TEXT,
    "product_id" TEXT,
    "scheduled_change_action" TEXT,
    "current_period_start" TIMESTAMP(3),
    "current_period_end" TIMESTAMP(3),
    "last_transaction_id" TEXT,
    "last_event_at" TIMESTAMP(3),
    "raw_items" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "paddle_subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "paddle_webhook_events" (
    "event_id" TEXT NOT NULL,
    "event_type" TEXT NOT NULL,
    "occurred_at" TIMESTAMP(3),
    "status" TEXT NOT NULL,
    "processed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "error_message" TEXT,

    CONSTRAINT "paddle_webhook_events_pkey" PRIMARY KEY ("event_id")
);

-- CreateTable
CREATE TABLE "paddle_checkout_intents" (
    "id" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "expected_price_id" TEXT NOT NULL,
    "expected_product_id" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "expires_at" TIMESTAMP(3) NOT NULL,
    "consumed_at" TIMESTAMP(3),
    "consumed_customer_id" TEXT,
    "consumed_subscription_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "paddle_checkout_intents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "legacy_starter_grants" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "starts_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "legacy_starter_grants_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "paddle_customers_user_id_idx" ON "paddle_customers"("user_id");

-- CreateIndex
CREATE INDEX "paddle_customers_email_idx" ON "paddle_customers"("email");

-- CreateIndex
CREATE INDEX "paddle_subscriptions_user_id_status_idx" ON "paddle_subscriptions"("user_id", "status");

-- CreateIndex
CREATE INDEX "paddle_subscriptions_customer_id_idx" ON "paddle_subscriptions"("customer_id");

-- CreateIndex
CREATE INDEX "paddle_webhook_events_processed_at_idx" ON "paddle_webhook_events"("processed_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "paddle_checkout_intents_token_hash_key" ON "paddle_checkout_intents"("token_hash");

-- CreateIndex
CREATE INDEX "paddle_checkout_intents_user_id_status_idx" ON "paddle_checkout_intents"("user_id", "status");

-- CreateIndex
CREATE INDEX "paddle_checkout_intents_expires_at_idx" ON "paddle_checkout_intents"("expires_at");

-- CreateIndex
CREATE INDEX "legacy_starter_grants_user_id_status_idx" ON "legacy_starter_grants"("user_id", "status");

-- AddForeignKey
ALTER TABLE "paddle_customers" ADD CONSTRAINT "paddle_customers_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "paddle_subscriptions" ADD CONSTRAINT "paddle_subscriptions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "paddle_subscriptions" ADD CONSTRAINT "paddle_subscriptions_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "paddle_customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "paddle_checkout_intents" ADD CONSTRAINT "paddle_checkout_intents_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "legacy_starter_grants" ADD CONSTRAINT "legacy_starter_grants_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
