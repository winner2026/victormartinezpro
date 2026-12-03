import { NextRequest, NextResponse } from "next/server";
import { resolveCanonicalUser } from "@/lib/auth/resolveCanonicalUser";
import { getCoachingDashboard } from "@/application/coaching/getCoachingDashboard";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const identity = await resolveCanonicalUser(req);

    if (identity.status === "db_error") {
      return NextResponse.json(
        { error: "Error de base de datos al verificar identidad." },
        { status: 503 }
      );
    }

    if (!identity.userId) {
      return NextResponse.json(
        { error: "No autorizado. Inicia sesión o completa /onboarding." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const requestedUserId = searchParams.get("userId");
    if (requestedUserId && requestedUserId !== identity.userId) {
      return NextResponse.json(
        { error: "No tienes permiso para acceder al dashboard de otro usuario." },
        { status: 403 }
      );
    }

    const dashboardData = await getCoachingDashboard(identity.userId);

    return NextResponse.json({
      success: true,
      userId: identity.userId,
      data: dashboardData,
    });
  } catch (error) {
    console.error("[COACHING_DASHBOARD_API] Error:", error);
    return NextResponse.json(
      { error: "Error cargando el dashboard del entrenador." },
      { status: 500 }
    );
  }
}
