import { NextRequest, NextResponse } from "next/server";
import { resolveCanonicalUser } from "@/lib/auth/resolveCanonicalUser";
import { VoiceSessionStore } from "@/infrastructure/db/voiceSessionStore";
import { checkUsage, resolveEffectiveUserPlan } from "@/lib/usage/checkUsage";
import { PLAN_CONFIGS } from "@/types/Plan";

export const runtime = "nodejs";

/**
 * GET /api/my-sessions
 *
 * Obtiene el historial de sesiones de voz del usuario canónico actual (User.id).
 * Bloquea consultas de otros usuarios (403) y solicitudes sin identidad válida (401).
 */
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
        { error: "No tienes permiso para consultar sesiones de otro usuario." },
        { status: 403 }
      );
    }

    const effectivePlan = await resolveEffectiveUserPlan(identity.userId);
    if (!PLAN_CONFIGS[effectivePlan].hasHistory) {
      return NextResponse.json(
        {
          error: "El historial permanente está disponible en el plan STARTER (USD 12/mes).",
          code: "STARTER_REQUIRED",
          requiredPlan: "STARTER",
          currentPlan: effectivePlan,
        },
        { status: 403 }
      );
    }

    const sessions = await VoiceSessionStore.getSessionsByVisitor(identity.userId);
    const usageResult = await checkUsage(identity.userId).catch(() => ({
      currentUsage: sessions.length,
      maxAllowed: 3,
      resetsAt: null,
      allowed: true,
    }));

    const stats = {
      totalSessions: sessions.length,
      avgScore:
        sessions.length > 0
          ? Math.round(
              sessions.reduce((sum, s) => sum + Number(s.authorityScore || 0), 0) /
                sessions.length
            )
          : 0,
      highCount: sessions.filter((s) => s.authorityLevel === "HIGH").length,
      mediumCount: sessions.filter((s) => s.authorityLevel === "MEDIUM").length,
      lowCount: sessions.filter((s) => s.authorityLevel === "LOW").length,
      evolution: sessions
        .slice(0, 10)
        .reverse()
        .map((s) => ({
          date: String(s.createdAt),
          score: Number(s.authorityScore || 0),
          level: s.authorityLevel,
        })),
    };

    return NextResponse.json({
      success: true,
      data: {
        userId: identity.userId,
        sessions: sessions.map((s) => ({
          id: s.id,
          createdAt: String(s.createdAt),
          transcription:
            typeof s.transcription === "string"
              ? s.transcription.substring(0, 100) +
                (s.transcription.length > 100 ? "..." : "")
              : "",
          authorityLevel: s.authorityLevel,
          authorityScore: Number(s.authorityScore || 0),
          wordsPerMinute: Number(s.wordsPerMinute || 0),
          durationSeconds: Number(s.durationSeconds || 0),
          strengths: s.strengths,
          weaknesses: s.weaknesses,
          diagnosis: s.feedbackDiagnostico,
        })),
        stats,
        usage: {
          current: usageResult.currentUsage,
          limit: usageResult.maxAllowed,
          resetDate: usageResult.resetsAt,
          isLimitReached: !usageResult.allowed,
        },
      },
    });
  } catch (error) {
    console.error("[MY-SESSIONS] Error:", error);
    return NextResponse.json(
      {
        error: "Error al obtener historial",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
