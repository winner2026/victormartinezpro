// src/lib/usage/checkUsage.ts
import { prisma } from "@/infrastructure/db/client";
import { PlanType, PLAN_CONFIGS, migrateLegacyPlan } from "@/types/Plan";
import { resolveStarterSubscriptionStatus } from "@/lib/commerce/entitlements";

export type UsageCheckResult = {
  allowed: boolean;
  reserved?: boolean;
  reservationId?: string;
  planType?: PlanType;
  reason?: "FREE_LIMIT_REACHED" | "STARTER_LIMIT_REACHED" | "PREMIUM_LIMIT_REACHED" | "DB_ERROR";
  currentUsage: number;
  maxAllowed: number;
  resetsAt?: string;
};

let reservationTableEnsured = false;

async function ensureReservationTable(tx: any): Promise<void> {
  if (reservationTableEnsured) return;
  await tx.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS analysis_reservations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  reservationTableEnsured = true;
}

/**
 * Reserva atómica distribuida de un cupo de análisis usando PostgreSQL SELECT ... FOR UPDATE.
 * Registra una reserva identificable (RESERVED) dentro de la misma transacción.
 */
export async function reserveAnalysisSlot(
  userId: string,
  customPrisma: typeof prisma = prisma
): Promise<UsageCheckResult> {
  try {
    return await customPrisma.$transaction(async (tx) => {
      await ensureReservationTable(tx);

      // Bloqueo de fila a nivel PostgreSQL: serializa cualquier instancia concurrente para este userId
      const lockedUsers = await tx.$queryRaw<Array<{ id: string; plan: string }>>`
        SELECT id, plan FROM "users" WHERE id = ${userId} FOR UPDATE
      `;

      const lockedUser = lockedUsers?.[0];
      if (!lockedUser) {
        return {
          allowed: false,
          reserved: false,
          currentUsage: 0,
          maxAllowed: 0,
          reason: "DB_ERROR" as const,
        };
      }

      let planType = migrateLegacyPlan(lockedUser.plan || "FREE") as PlanType;
      // Comprobar existencia de paddle_subscriptions sin provocar error SQL que aborte la TX (42P01 -> 25P02)
      const subTableCheck = await tx.$queryRaw<Array<{ tbl: string | null }>>`
        SELECT to_regclass('public.paddle_subscriptions')::text AS tbl
      `;
      if (subTableCheck?.[0]?.tbl) {
        const starterSubStatus = await resolveStarterSubscriptionStatus(userId, tx as any, {
          throwOnError: true,
        });
        if (starterSubStatus === "ACTIVE") {
          planType = "STARTER";
        } else if (planType === "STARTER") {
          // Con paddle_subscriptions como fuente de verdad, un users.plan='STARTER' sin suscripción válida no conserva acceso
          planType = "FREE";
        }
      }

      const config = PLAN_CONFIGS[planType];
      const now = new Date();
      const monthStart = getMonthStart(now);

      let usage = await tx.usage.findUnique({ where: { userId } });
      if (!usage) {
        const [sessionTotal, sessionMonthly] = await Promise.all([
          tx.voiceSession.count({ where: { userId } }),
          tx.voiceSession.count({ where: { userId, createdAt: { gte: monthStart } } }),
        ]);
        usage = await tx.usage.create({
          data: {
            userId,
            fingerprint: `uid:${userId}`,
            planType,
            totalAnalyses: sessionTotal,
            monthlyAnalyses: sessionMonthly,
            monthStart,
            lastAnalysisAt: now,
          },
        });
      }

      const isNewMonth = new Date(usage.monthStart).getTime() < monthStart.getTime();
      const currentMonthly = isNewMonth ? 0 : usage.monthlyAnalyses;
      const currentTotal = usage.totalAnalyses;

      if (config.maxAnalysesTotal !== -1 && currentTotal >= config.maxAnalysesTotal) {
        return {
          allowed: false,
          reserved: false,
          planType,
          reason: "FREE_LIMIT_REACHED" as const,
          currentUsage: currentTotal,
          maxAllowed: config.maxAnalysesTotal,
        };
      }

      if (config.maxAnalysesPerMonth !== -1 && currentMonthly >= config.maxAnalysesPerMonth) {
        return {
          allowed: false,
          reserved: false,
          planType,
          reason: (planType === "STARTER" ? "STARTER_LIMIT_REACHED" : "PREMIUM_LIMIT_REACHED") as "STARTER_LIMIT_REACHED" | "PREMIUM_LIMIT_REACHED",
          currentUsage: currentMonthly,
          maxAllowed: config.maxAnalysesPerMonth,
          resetsAt: getNextMonthStart(now).toISOString(),
        };
      }

      const reservationId = crypto.randomUUID();

      // Reserva atómica + cambio de período mensual dentro de la misma transacción
      await tx.usage.update({
        where: { userId },
        data: {
          planType,
          totalAnalyses: currentTotal + 1,
          monthlyAnalyses: currentMonthly + 1,
          monthStart: isNewMonth ? monthStart : usage.monthStart,
          lastAnalysisAt: now,
        },
      });

      await tx.$executeRaw`
        INSERT INTO analysis_reservations (id, user_id, status)
        VALUES (${reservationId}, ${userId}, 'RESERVED')
      `;

      const nextCount = config.maxAnalysesTotal !== -1 ? currentTotal + 1 : currentMonthly + 1;
      const maxAllowed = config.maxAnalysesTotal !== -1 ? config.maxAnalysesTotal : config.maxAnalysesPerMonth;

      return {
        allowed: true,
        reserved: true,
        reservationId,
        planType,
        currentUsage: nextCount,
        maxAllowed,
      };
    }, { maxWait: 10000, timeout: 15000 });
  } catch (error: any) {
    console.error("[RESERVE_SLOT] Error:", {
      code: error?.code,
      meta: error?.meta,
      message: error?.message,
    });
    return {
      allowed: false,
      reserved: false,
      currentUsage: 0,
      maxAllowed: 0,
      reason: "DB_ERROR",
    };
  }
}

/**
 * Marca una reserva como COMPLETED una vez que el análisis vocal terminó correctamente.
 * Evita que fallos posteriores de guardado/HTTP liberen un cupo ya consumido.
 */
export async function completeAnalysisSlot(
  reservationId: string | undefined,
  userId: string,
  customPrisma: typeof prisma = prisma
): Promise<boolean> {
  if (!reservationId) return false;
  try {
    const updated = await customPrisma.$queryRaw<Array<{ id: string }>>`
      UPDATE analysis_reservations
      SET status = 'COMPLETED', updated_at = NOW()
      WHERE id = ${reservationId} AND user_id = ${userId} AND status = 'RESERVED'
      RETURNING id
    `;
    return (updated?.length ?? 0) > 0;
  } catch (error) {
    console.error("[COMPLETE_SLOT] Error:", error);
    return false;
  }
}

/**
 * Libera un cupo reservado EXACTAMENTE UNA VEZ (solo si sigue en estado RESERVED).
 * Si ya está COMPLETED o RELEASED, no resta contadores.
 */
export async function releaseAnalysisSlot(
  reservationId: string | undefined,
  userId: string,
  customPrisma: typeof prisma = prisma
): Promise<boolean> {
  if (!reservationId) return false;
  try {
    return await customPrisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "users" WHERE id = ${userId} FOR UPDATE`;

      const transitioned = await tx.$queryRaw<Array<{ id: string }>>`
        UPDATE analysis_reservations
        SET status = 'RELEASED', updated_at = NOW()
        WHERE id = ${reservationId} AND user_id = ${userId} AND status = 'RESERVED'
        RETURNING id
      `;

      if (!transitioned || transitioned.length === 0) {
        return false; // Idempotente: ya fue liberada o completada
      }

      const usage = await tx.usage.findUnique({ where: { userId } });
      if (!usage) return false;

      await tx.usage.update({
        where: { userId },
        data: {
          totalAnalyses: Math.max(0, usage.totalAnalyses - 1),
          monthlyAnalyses: Math.max(0, usage.monthlyAnalyses - 1),
        },
      });
      return true;
    }, { maxWait: 10000, timeout: 15000 });
  } catch (error) {
    console.error("[RELEASE_SLOT] Error:", error);
    return false;
  }
}

export async function resolveEffectiveUserPlan(
  userId: string,
  customPrisma: typeof prisma = prisma,
  now: Date = new Date()
): Promise<PlanType> {
  const [user, starterSubStatus] = await Promise.all([
    customPrisma.user.findUnique({
      where: { id: userId },
      select: { plan: true }
    }),
    resolveStarterSubscriptionStatus(userId, customPrisma, { now }),
  ]);

  const rawPlan = user?.plan || "FREE";
  let planType = migrateLegacyPlan(rawPlan) as PlanType;

  // Solo una suscripción activa de VOZ EFECTIVA STARTER (Paddle) concede STARTER.
  // Los cursos individuales de Hotmart (ej. sin-miedo-a-hablar) NO elevan el plan.
  if (starterSubStatus === "ACTIVE") {
    planType = "STARTER";
  } else if (planType === "STARTER") {
    const subTableCheck = await customPrisma.$queryRaw<Array<{ tbl: string | null }>>`
      SELECT to_regclass('public.paddle_subscriptions')::text AS tbl
    `.catch(() => [{ tbl: null }]);
    if (subTableCheck?.[0]?.tbl) {
      planType = "FREE";
    } else if (starterSubStatus === "EXPIRED_OR_REVOKED") {
      planType = "FREE";
    }
  }

  return planType;
}

export async function checkUsage(userId: string): Promise<UsageCheckResult> {
  try {
    const planType = await resolveEffectiveUserPlan(userId);
    const config = PLAN_CONFIGS[planType];

    // Check TOTAL limit (for FREE plan: 3 análisis totales)
    if (config.maxAnalysesTotal !== -1) {
      const totalUsage = await prisma.voiceSession.count({
        where: { userId }
      });

      if (totalUsage >= config.maxAnalysesTotal) {
        return {
          allowed: false,
          planType,
          reason: "FREE_LIMIT_REACHED",
          currentUsage: totalUsage,
          maxAllowed: config.maxAnalysesTotal
        };
      }

      return {
        allowed: true,
        planType,
        currentUsage: totalUsage,
        maxAllowed: config.maxAnalysesTotal
      };
    }

    // Check MONTHLY limit (for STARTER: 30 análisis/mes)
    if (config.maxAnalysesPerMonth !== -1) {
      const monthStart = getMonthStart(new Date());
      
      const monthlyUsage = await prisma.voiceSession.count({
        where: {
          userId,
          createdAt: { gte: monthStart }
        }
      });

      if (monthlyUsage >= config.maxAnalysesPerMonth) {
        return {
          allowed: false,
          planType,
          reason: planType === "STARTER" ? "STARTER_LIMIT_REACHED" : "PREMIUM_LIMIT_REACHED",
          currentUsage: monthlyUsage,
          maxAllowed: config.maxAnalysesPerMonth,
          resetsAt: getNextMonthStart(new Date()).toISOString()
        };
      }

      return {
        allowed: true,
        planType,
        currentUsage: monthlyUsage,
        maxAllowed: config.maxAnalysesPerMonth
      };
    }

    // Default: allow (shouldn't reach here with current config)
    return {
      allowed: true,
      currentUsage: 0,
      maxAllowed: -1
    };

  } catch (error) {
    console.error("[CHECK_USAGE] Error:", error);
    // Fail-closed: nunca permitir análisis ilimitados si falla la base de datos
    return {
      allowed: false,
      currentUsage: 0,
      maxAllowed: 0,
      reason: "DB_ERROR"
    };
  }
}

// Helper functions
function getMonthStart(date: Date): Date {
  const d = new Date(date);
  d.setUTCDate(1);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

function getNextMonthStart(date: Date): Date {
  const d = new Date(date);
  d.setUTCMonth(d.getUTCMonth() + 1);
  d.setUTCDate(1);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}
