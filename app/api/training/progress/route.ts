export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { resolveCanonicalUser } from "@/lib/auth/resolveCanonicalUser";
import { generateThirtyDayPlan } from "@/application/training/GenerateThirtyDayPlan";
import { updateDailyProgress } from "@/application/training/UpdateDailyProgress";

/**
 * GET /api/training/progress
 * Devuelve la evaluación de progreso y comparación de métricas del Plan de 30 Días.
 */
export async function GET(req: NextRequest) {
  try {
    const identity = await resolveCanonicalUser(req);
    const data = await generateThirtyDayPlan(identity.userId);

    return NextResponse.json({
      success: true,
      userId: identity.userId,
      hasDiagnostic: data.hasDiagnostic,
      completedDays: data.plan.completedDays,
      currentDay: data.plan.currentDay,
      evaluation: data.evaluation,
    });
  } catch (error) {
    console.error("[TRAINING_PROGRESS_GET] Error:", error);
    return NextResponse.json(
      { error: "Error consultando progreso del plan" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/training/progress
 * Marca un día (1..30) como completado para el usuario canónico autenticado/invitado.
 */
export async function POST(req: NextRequest) {
  try {
    const identity = await resolveCanonicalUser(req);
    if (!identity.userId) {
      return NextResponse.json(
        { error: "Identidad no verificada. Completa el diagnóstico o inicia sesión." },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => null);
    const day = Number(body?.day);

    if (!Number.isInteger(day) || day < 1 || day > 30) {
      return NextResponse.json(
        { error: "El campo 'day' debe ser un entero entre 1 y 30." },
        { status: 400 }
      );
    }

    const result = await updateDailyProgress({
      userId: identity.userId,
      day,
      exerciseId: typeof body?.exerciseId === "string" ? body.exerciseId : null,
      selfRating: body?.selfRating != null ? Number(body.selfRating) : null,
      notes: typeof body?.notes === "string" ? body.notes : null,
    });

    return NextResponse.json({
      success: true,
      alreadyCompleted: result.alreadyCompleted,
      day: result.day,
      ...result.data,
    });
  } catch (error) {
    console.error("[TRAINING_PROGRESS_POST] Error:", error);
    return NextResponse.json(
      { error: "Error actualizando progreso diario" },
      { status: 500 }
    );
  }
}
