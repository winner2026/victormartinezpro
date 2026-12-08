-- CreateTable
CREATE TABLE "waitlist_signups" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "willing_to_pay" TEXT NOT NULL,
    "problem_summary" TEXT,
    "source" TEXT NOT NULL DEFAULT 'direct',
    "utm_source" TEXT,
    "utm_medium" TEXT,
    "utm_campaign" TEXT,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "marketing_consent" BOOLEAN NOT NULL DEFAULT false,
    "unsubscribe_token" TEXT NOT NULL,
    "unsubscribed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "waitlist_signups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "waitlist_visits" (
    "id" TEXT NOT NULL,
    "visitor_hash" TEXT NOT NULL,
    "day_bucket" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'direct',
    "utm_source" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "waitlist_visits_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "waitlist_signups_email_key" ON "waitlist_signups"("email");

-- CreateIndex
CREATE UNIQUE INDEX "waitlist_signups_unsubscribe_token_key" ON "waitlist_signups"("unsubscribe_token");

-- CreateIndex
CREATE INDEX "waitlist_signups_status_idx" ON "waitlist_signups"("status");

-- CreateIndex
CREATE INDEX "waitlist_signups_willing_to_pay_idx" ON "waitlist_signups"("willing_to_pay");

-- CreateIndex
CREATE INDEX "waitlist_signups_source_idx" ON "waitlist_signups"("source");

-- CreateIndex
CREATE INDEX "waitlist_signups_created_at_idx" ON "waitlist_signups"("created_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "waitlist_visits_visitor_hash_day_bucket_key" ON "waitlist_visits"("visitor_hash", "day_bucket");

-- CreateIndex
CREATE INDEX "waitlist_visits_day_bucket_idx" ON "waitlist_visits"("day_bucket");

-- CreateIndex
CREATE INDEX "waitlist_visits_source_idx" ON "waitlist_visits"("source");
