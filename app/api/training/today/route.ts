export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { resolveCanonicalUser } from "@/lib/auth/resolveCanonicalUser";
import { generateThirtyDayPlan } from "@/application/training/GenerateThirtyDayPlan";

/**
 * GET /api/training/today
 * Devuelve la misión del día actual dentro del Plan de 30 Días.
 */
export async function GET(req: NextRequest) {
  try {
    const identity = await resolveCanonicalUser(req);
    const data = await generateThirtyDayPlan(identity.userId);
    const todayMission =
      data.plan.missions.find((m) => m.day === data.plan.currentDay) ||
      data.plan.missions[0];

    return NextResponse.json({
      success: true,
      userId: identity.userId,
      hasDiagnostic: data.hasDiagnostic,
      currentDay: data.plan.currentDay,
      mission: todayMission,
      evaluation: data.evaluation,
      recommendedProducts: data.plan.recommendedProducts,
    });
  } catch (error) {
    console.error("[TRAINING_TODAY_API] Error:", error);
    return NextResponse.json(
      { error: "Error obteniendo la misión de hoy" },
      { status: 500 }
    );
  }
}
