import { NextRequest, NextResponse } from "next/server";
import { resolveCanonicalUser } from "@/lib/auth/resolveCanonicalUser";
import {
  isValidStarterGoal,
  setStarterGoal,
} from "@/application/starter/starterEvolutionService";

export const runtime = "nodejs";

export async function PUT(req: NextRequest) {
  try {
    const identity = await resolveCanonicalUser(req);

    if (identity.status === "db_error") {
      return NextResponse.json(
        { error: "Error de base de datos al verificar tu identidad." },
        { status: 503 }
      );
    }

    if (!identity.userId) {
      return NextResponse.json(
        { error: "Debes iniciar sesión para guardar tu objetivo." },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => null);
    const goalKey = body?.goalKey;

    if (!isValidStarterGoal(goalKey)) {
      return NextResponse.json(
        { error: "Objetivo inválido. Opciones válidas: RITMO, PAUSAS, CONSISTENCIA." },
        { status: 400 }
      );
    }

    const result = await setStarterGoal(identity.userId, goalKey);
    if (!result.allowed) {
      return NextResponse.json(
        {
          error: "Guardar objetivos personales es exclusivo del plan STARTER (USD 12/mes).",
          code: "STARTER_REQUIRED",
        },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      goalKey: result.goalKey,
    });
  } catch (error) {
    console.error("[STARTER_GOAL_API] Error:", error);
    return NextResponse.json(
      { error: "Error interno al guardar tu objetivo." },
      { status: 500 }
    );
  }
}
