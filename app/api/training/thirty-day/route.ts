export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { resolveCanonicalUser } from "@/lib/auth/resolveCanonicalUser";
import { generateThirtyDayPlan } from "@/application/training/GenerateThirtyDayPlan";

/**
 * GET /api/training/thirty-day
 * Devuelve el Plan de Evolución de 30 Días persistido y su evaluación de progreso.
 */
export async function GET(req: NextRequest) {
  try {
    const identity = await resolveCanonicalUser(req);
    const data = await generateThirtyDayPlan(identity.userId);

    return NextResponse.json({
      success: true,
      userId: identity.userId,
      ...data,
    });
  } catch (error) {
    console.error("[THIRTY_DAY_API] Error:", error);
    return NextResponse.json(
      { error: "Error generando el Plan de Evolución de 30 Días" },
      { status: 500 }
    );
  }
}
