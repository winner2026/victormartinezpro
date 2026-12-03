import { NextRequest, NextResponse } from "next/server";
import { resolveCanonicalUser } from "@/lib/auth/resolveCanonicalUser";
import { VoiceSessionStore } from "@/infrastructure/db/voiceSessionStore";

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
        { error: "No autorizado. Inicia sesión o completa tu registro en /onboarding." },
        { status: 401 }
      );
    }

    const latestSession = await VoiceSessionStore.getLatestSession(identity.userId);

    if (!latestSession) {
      return NextResponse.json({
        success: true,
        userId: identity.userId,
        session: null,
        message: "No hay sesiones registradas para este usuario.",
      });
    }

    return NextResponse.json({
      success: true,
      userId: identity.userId,
      session: latestSession,
    });
  } catch (error) {
    console.error("Error fetching latest session:", error);
    return NextResponse.json(
      { error: "Error obteniendo la sesión más reciente" },
      { status: 500 }
    );
  }
}
