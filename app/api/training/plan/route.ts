import { NextRequest, NextResponse } from "next/server";
import { resolveCanonicalUser } from "@/lib/auth/resolveCanonicalUser";
import { prisma } from "@/infrastructure/db/client";
import { VoiceSessionStore } from "@/infrastructure/db/voiceSessionStore";
import {
  determineArchetypeFromVoice,
  evaluateDeclaredDiagnostic,
  type PrimaryObstacleCode,
} from "@/domain/archetype/ArchetypeEngine";
import { buildPersonalizedTrainingPlan } from "@/domain/training/PersonalizedTrainingEngine";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const identity = await resolveCanonicalUser(req);

    if (!identity.userId) {
      return NextResponse.json({
        success: true,
        hasDiagnostic: false,
        plan: buildPersonalizedTrainingPlan({}),
      });
    }

    const [latestSession, latestOnboarding] = await Promise.all([
      VoiceSessionStore.getLatestSession(identity.userId).catch(() => null),
      prisma.coachingRecord
        .findFirst({
          where: { payload: { path: ["userId"], equals: identity.userId } },
          orderBy: { createdAt: "desc" },
        })
        .catch(() => null),
    ]);

    const savedAnswers =
      ((latestOnboarding?.payload as Record<string, any> | null)?.answers as Record<
        string,
        string
      >) || {};

    const declared =
      Object.keys(savedAnswers).length > 0
        ? evaluateDeclaredDiagnostic(savedAnswers)
        : null;

    let observedArchetypeId: string | null =
      declared?.declaredProfile.archetype?.id || null;
    let weaknesses: string[] = [];

    if (latestSession) {
      const observed = determineArchetypeFromVoice({
        wordsPerMinute: Number(latestSession.wordsPerMinute || 130),
        avgPauseDuration: Number(latestSession.avgPauseDuration || 0.8),
        pitchVariation:
          latestSession.pitchVariation != null
            ? Number(latestSession.pitchVariation)
            : null,
        energyStability:
          latestSession.energyStability != null
            ? Number(latestSession.energyStability)
            : null,
        fillerCount: Number(latestSession.fillerCount || 0),
      });
      observedArchetypeId = observed.archetype.id;
      weaknesses = Array.isArray(latestSession.weaknesses)
        ? latestSession.weaknesses
        : [];
    }

    const obstacleCode: PrimaryObstacleCode =
      declared?.primaryObstacle.code || "NINGUNO_CRITICO";

    const plan = buildPersonalizedTrainingPlan({
      observedArchetypeId,
      obstacleCode,
      developmentNeeds: declared?.developmentNeeds || [],
      lastSessionWeaknesses: weaknesses,
    });

    return NextResponse.json({
      success: true,
      hasDiagnostic: !!(latestSession || declared),
      userId: identity.userId,
      plan,
    });
  } catch (error) {
    console.error("[TRAINING_PLAN_API] Error:", error);
    return NextResponse.json(
      { error: "Error generando plan de entrenamiento personalizado" },
      { status: 500 }
    );
  }
}
