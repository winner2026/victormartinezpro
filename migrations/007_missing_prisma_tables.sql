-- Migración 007: Creación exclusiva de las 4 tablas faltantes de schema.prisma en NeonDB
-- NO modifica ni elimina ninguna tabla existente (users: 7 registros preservados).
-- Generada para revisión manual antes de aplicar en producción.

-- 1. onboarding_profiles (OnboardingProfile)
CREATE TABLE IF NOT EXISTS "onboarding_profiles" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "objective" TEXT,
  "difficulty" TEXT,
  "profession" TEXT,
  "situation" TEXT,
  "interest" TEXT,
  "ageRange" TEXT,
  "gender" TEXT,
  "isCompleted" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "onboarding_profiles_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "onboarding_profiles_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id")
    ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "onboarding_profiles_user_id_key"
  ON "onboarding_profiles"("user_id");

-- 2. funnel_events (FunnelEvent)
CREATE TABLE IF NOT EXISTS "funnel_events" (
  "id" TEXT NOT NULL,
  "user_id" TEXT,
  "anonymous_id" TEXT,
  "session_id" TEXT,
  "event_name" TEXT NOT NULL,
  "metadata" JSONB NOT NULL DEFAULT '{}'::jsonb,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "funnel_events_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "funnel_events_user_id_created_at_idx"
  ON "funnel_events"("user_id", "created_at" DESC);

CREATE INDEX IF NOT EXISTS "funnel_events_anonymous_id_created_at_idx"
  ON "funnel_events"("anonymous_id", "created_at" DESC);

CREATE INDEX IF NOT EXISTS "funnel_events_event_name_created_at_idx"
  ON "funnel_events"("event_name", "created_at" DESC);

-- 3. purchases (Purchase)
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
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "purchases_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "purchases_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id")
    ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "purchases_transaction_id_key"
  ON "purchases"("transaction_id");

CREATE INDEX IF NOT EXISTS "purchases_user_id_status_idx"
  ON "purchases"("user_id", "status");

CREATE INDEX IF NOT EXISTS "purchases_buyer_email_idx"
  ON "purchases"("buyer_email");

-- 4. product_entitlements (ProductEntitlement)
CREATE TABLE IF NOT EXISTS "product_entitlements" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "product_id" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'ACTIVE',
  "source_purchase_id" TEXT,
  "granted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "revoked_at" TIMESTAMP(3),
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "product_entitlements_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "product_entitlements_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id")
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "product_entitlements_source_purchase_id_fkey"
    FOREIGN KEY ("source_purchase_id") REFERENCES "purchases"("id")
    ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "product_entitlements_user_id_product_id_key"
  ON "product_entitlements"("user_id", "product_id");

CREATE INDEX IF NOT EXISTS "product_entitlements_user_id_status_idx"
  ON "product_entitlements"("user_id", "status");
