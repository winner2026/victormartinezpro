-- CreateTable
CREATE TABLE IF NOT EXISTS "funnel_events" (
    "id" TEXT NOT NULL,
    "user_id" TEXT,
    "anonymous_id" TEXT,
    "session_id" TEXT,
    "event_name" TEXT NOT NULL,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "funnel_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "funnel_events_user_id_created_at_idx" ON "funnel_events"("user_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "funnel_events_anonymous_id_created_at_idx" ON "funnel_events"("anonymous_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "funnel_events_event_name_created_at_idx" ON "funnel_events"("event_name", "created_at" DESC);
