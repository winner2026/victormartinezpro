import { NextRequest, NextResponse } from "next/server";
import { resolveCanonicalUser } from "@/lib/auth/resolveCanonicalUser";
import { getStarterDashboardData } from "@/application/starter/starterEvolutionService";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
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
        { error: "Debes iniciar sesión para acceder al panel STARTER." },
        { status: 401 }
      );
    }

    const result = await getStarterDashboardData(identity.userId);
    if (!result.allowed) {
      return NextResponse.json(
        {
          error: "El panel de evolución vocal es exclusivo del plan STARTER (USD 12/mes).",
          code: "STARTER_REQUIRED",
          currentPlan: "currentPlan" in result ? result.currentPlan : "FREE",
        },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("[STARTER_DASHBOARD_API] Error:", error);
    return NextResponse.json(
      { error: "Error interno al cargar el panel STARTER." },
      { status: 500 }
    );
  }
}
