import { prisma } from "@/infrastructure/db/client";
import {
  generateThirtyDayPlan,
  type ThirtyDayPlanPayload,
} from "@/application/training/GenerateThirtyDayPlan";

export interface UpdateDailyProgressInput {
  userId: string;
  day: number;
  exerciseId?: string | null;
  selfRating?: number | null;
  notes?: string | null;
}

export interface UpdateDailyProgressResult {
  alreadyCompleted: boolean;
  day: number;
  data: ThirtyDayPlanPayload;
}

export async function updateDailyProgress(
  input: UpdateDailyProgressInput,
  customPrisma: typeof prisma = prisma
): Promise<UpdateDailyProgressResult> {
  if (!input.userId || typeof input.userId !== "string") {
    throw new Error("UNAUTHORIZED_USER");
  }
  if (!Number.isInteger(input.day) || input.day < 1 || input.day > 30) {
    throw new Error("INVALID_DAY");
  }

  const selfRating =
    input.selfRating != null &&
    Number.isFinite(input.selfRating) &&
    input.selfRating >= 1 &&
    input.selfRating <= 5
      ? Math.round(input.selfRating)
      : null;

  const notes =
    typeof input.notes === "string" && input.notes.trim().length > 0
      ? input.notes.trim().slice(0, 500)
      : null;

  const txOutcome = await customPrisma.$transaction(async (tx) => {
    const completedEvents = await tx.funnelEvent.findMany({
      where: {
        userId: input.userId,
        eventName: "TRAINING_DAY_COMPLETED",
      },
      select: {
        id: true,
        metadata: true,
      },
    });

    const completedSet = new Set<number>();
    for (const ev of completedEvents) {
      const meta =
        ev.metadata && typeof ev.metadata === "object"
          ? (ev.metadata as Record<string, unknown>)
          : {};
      const d = Number(meta.day);
      if (Number.isInteger(d) && d >= 1 && d <= 30) {
        completedSet.add(d);
      }
    }

    if (completedSet.has(input.day)) {
      return { alreadyCompleted: true };
    }

    const isFirstDay = completedSet.size === 0;
    const newCount = completedSet.size + 1;

    await tx.funnelEvent.create({
      data: {
        userId: input.userId,
        eventName: "TRAINING_DAY_COMPLETED",
        metadata: {
          day: input.day,
          exerciseId: input.exerciseId || null,
          selfRating,
          notes,
        },
      },
    });

    if (isFirstDay) {
      await tx.funnelEvent.create({
        data: {
          userId: input.userId,
          eventName: "THIRTY_DAY_PLAN_STARTED",
          metadata: { firstDay: input.day },
        },
      });
    }

    if (newCount === 15) {
      await tx.funnelEvent.create({
        data: {
          userId: input.userId,
          eventName: "THIRTY_DAY_PLAN_MIDPOINT",
          metadata: { completedCount: 15 },
        },
      });
    }

    if (newCount === 30) {
      await tx.funnelEvent.create({
        data: {
          userId: input.userId,
          eventName: "THIRTY_DAY_PLAN_COMPLETED",
          metadata: { completedCount: 30 },
        },
      });
    }

    return { alreadyCompleted: false };
  });

  const data = await generateThirtyDayPlan(input.userId, customPrisma);

  return {
    alreadyCompleted: txOutcome.alreadyCompleted,
    day: input.day,
    data,
  };
}
