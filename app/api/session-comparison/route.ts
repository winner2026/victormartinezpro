import { NextRequest, NextResponse } from "next/server";
import { resolveCanonicalUser } from "@/lib/auth/resolveCanonicalUser";
import { getPreviousSession } from "@/application/tracking/getPreviousSession";
import { generateDynamicCopy } from "@/domain/voice/generateDynamicCopy";
import { VoiceMetrics } from "@/domain/voice/VoiceMetrics";
import { resolveEffectiveUserPlan } from "@/lib/usage/checkUsage";
import { PLAN_CONFIGS } from "@/types/Plan";

export const runtime = "nodejs";

/**
 * POST /api/session-comparison
 *
 * Compara la sesión actual con la sesión anterior del usuario canónico autenticado/registrado.
 */
export async function POST(request: NextRequest) {
  try {
    const identity = await resolveCanonicalUser(request);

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

    const body = await request.json();
    const { userId: requestedUserId, currentMetrics, currentScore } = body;

    if (requestedUserId && requestedUserId !== identity.userId) {
      return NextResponse.json(
        { error: "No tienes permiso para comparar sesiones de otro usuario." },
        { status: 403 }
      );
    }

    const effectivePlan = await resolveEffectiveUserPlan(identity.userId);
    if (!PLAN_CONFIGS[effectivePlan].hasReRecord) {
      return NextResponse.json(
        {
          error: "La comparación de evolución entre análisis está disponible en el plan STARTER (USD 12/mes).",
          code: "STARTER_REQUIRED",
          requiredPlan: "STARTER",
          currentPlan: effectivePlan,
        },
        { status: 403 }
      );
    }

    if (!currentMetrics || currentScore === undefined) {
      return NextResponse.json(
        { error: "currentMetrics y currentScore son requeridos" },
        { status: 400 }
      );
    }

    const previousSession = await getPreviousSession(identity.userId);

    const dynamicCopy = previousSession
      ? generateDynamicCopy(
          currentMetrics as VoiceMetrics,
          previousSession.metrics
        )
      : [];

    return NextResponse.json({
      userId: identity.userId,
      hasPreviousSession: !!previousSession,
      previousScore: previousSession?.authorityScore ?? null,
      currentScore,
      dynamicCopy,
    });
  } catch (error) {
    console.error("Error en session-comparison:", error);
    return NextResponse.json(
      { error: "Error al comparar sesiones" },
      { status: 500 }
    );
  }
}
