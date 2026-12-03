-- CreateTable
CREATE TABLE IF NOT EXISTS "purchases" (
    "id" TEXT NOT NULL,
    "transaction_id" TEXT NOT NULL,
    "provider" TEXT NOT NULL DEFAULT 'hotmart',
    "user_id" TEXT,
    "buyer_email" TEXT,
    "product_id" TEXT NOT NULL,
    "product_name" TEXT,
    "status" TEXT NOT NULL DEFAULT 'COMPLETED',
    "amount" DOUBLE PRECISION,
    "refunded_amount" DOUBLE PRECISION DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "purchased_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "refunded_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "purchases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "product_entitlements" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "product_id" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "source_purchase_id" TEXT,
    "granted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revoked_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_entitlements_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "purchases_transaction_id_key" ON "purchases"("transaction_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "purchases_user_id_status_idx" ON "purchases"("user_id", "status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "purchases_buyer_email_idx" ON "purchases"("buyer_email");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "product_entitlements_user_id_product_id_key" ON "product_entitlements"("user_id", "product_id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "product_entitlements_user_id_status_idx" ON "product_entitlements"("user_id", "status");

-- AddForeignKey
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_entitlements" ADD CONSTRAINT "product_entitlements_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_entitlements" ADD CONSTRAINT "product_entitlements_source_purchase_id_fkey" FOREIGN KEY ("source_purchase_id") REFERENCES "purchases"("id") ON DELETE SET NULL ON UPDATE CASCADE;
