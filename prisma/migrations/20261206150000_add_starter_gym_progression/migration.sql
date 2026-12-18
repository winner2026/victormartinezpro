-- CreateTable
CREATE TABLE "starter_gym_progressions" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "unlocked_count" INTEGER NOT NULL DEFAULT 1,
    "current_exercise_id" TEXT NOT NULL,
    "phase" TEXT NOT NULL DEFAULT 'PROGRESSION',
    "last_unlocked_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "consolidated_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "starter_gym_progressions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "starter_exercise_completions" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "exercise_id" TEXT NOT NULL,
    "exercise_index" INTEGER NOT NULL,
    "completed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "metadata" JSONB,

    CONSTRAINT "starter_exercise_completions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "starter_gym_progressions_user_id_key" ON "starter_gym_progressions"("user_id");

-- CreateIndex
CREATE INDEX "starter_gym_progressions_phase_idx" ON "starter_gym_progressions"("phase");

-- CreateIndex
CREATE INDEX "starter_exercise_completions_user_id_exercise_id_completed_at_idx" ON "starter_exercise_completions"("user_id", "exercise_id", "completed_at");

-- CreateIndex
CREATE INDEX "starter_exercise_completions_user_id_completed_at_idx" ON "starter_exercise_completions"("user_id", "completed_at");

-- AddForeignKey
ALTER TABLE "starter_gym_progressions" ADD CONSTRAINT "starter_gym_progressions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "starter_exercise_completions" ADD CONSTRAINT "starter_exercise_completions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
