export const runtime = "nodejs";
export const maxDuration = 60; 

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { prisma } from '@/infrastructure/db/client';
import { decodeAudio } from '@/infrastructure/audio/PitchAnalysis';
import { analyzeSpectralCharacteristics } from '@/infrastructure/audio/SpectralAnalysis';
import { CoachingRepository } from '@/infrastructure/db/repositories/coachingRepository';
import { diagnoseAndPrescribeUseCase } from '@/application/coaching/diagnoseAndPrescribeUseCase';
import { VoiceSessionStore } from '@/infrastructure/db/voiceSessionStore';
import { analyzeVoiceUseCase } from '@/application/analyzeVoice/analyzeVoiceUseCase';
import { resolveCanonicalUser } from '@/lib/auth/resolveCanonicalUser';
import { recordFunnelEvent } from '@/lib/events/funnelTracker';
import { reserveAnalysisSlot, completeAnalysisSlot, releaseAnalysisSlot } from '@/lib/usage/checkUsage';
import {
  VOICE_ARCHETYPES,
  determineArchetypeFromVoice,
  evaluateDeclaredDiagnostic,
  ARCHETYPE_FIRST_PRACTICES,
  recommendProgramForProfile,
} from '@/domain/archetype/ArchetypeEngine';

// Mutex en memoria por userId para evitar condiciones de carrera (peticiones paralelas)
const userAnalysisLocks = new Map<string, Promise<unknown>>();

async function withUserLock<T>(userId: string, fn: () => Promise<T>): Promise<T> {
  const prev = userAnalysisLocks.get(userId) || Promise.resolve();
  let release!: () => void;
  const next = new Promise<void>((resolve) => {
    release = resolve;
  });
  userAnalysisLocks.set(userId, prev.then(() => next));

  await prev;
  try {
    return await fn();
  } finally {
    release();
    if (userAnalysisLocks.get(userId) === next) {
      userAnalysisLocks.delete(userId);
    }
  }
}

export async function POST(req: NextRequest) {
  try {
    const identity = await resolveCanonicalUser(req);
    if (identity.status === 'db_error') {
      return NextResponse.json({ error: 'Error de base de datos al validar tu identidad.' }, { status: 503 });
    }
    const userId = identity.userId;

    if (!userId) {
      return NextResponse.json({ error: 'Completa primero tu diagnóstico en /onboarding para usar el analizador de voz.' }, { status: 401 });
    }

    const formData = await req.formData();
    const audioFile = formData.get('audio') as File | null;
    
    if (!audioFile || audioFile.size === 0) {
      return NextResponse.json({ error: 'No se recibió audio' }, { status: 400 });
    }

    const MAX_AUDIO_BYTES = 2 * 1024 * 1024; // 2 MB máx (~30s de audio comprimido)
    if (audioFile.size > MAX_AUDIO_BYTES) {
      return NextResponse.json(
        { error: 'El audio excede el límite máximo permitido (30 segundos / 2 MB).' },
        { status: 413 }
      );
    }
    if (audioFile.size < 1024) {
      return NextResponse.json(
        { error: 'No se detectó suficiente audio para analizar.' },
        { status: 400 }
      );
    }

    return await withUserLock(userId, async () => {
    let reservationId: string | undefined;
    try {
    const usageResult = await reserveAnalysisSlot(userId);
    if (!usageResult.allowed) {
      if (usageResult.reason === 'DB_ERROR') {
        return NextResponse.json(
          { error: 'Error temporal verificando tu cuota de análisis. Inténtalo nuevamente.', code: 'DB_ERROR' },
          { status: 503 }
        );
      }
      return NextResponse.json({ 
        error: usageResult.reason === 'FREE_LIMIT_REACHED' 
          ? 'Ya utilizaste tus 3 análisis iniciales gratuitos. Activa el plan STARTER para continuar.'
          : 'Has alcanzado el límite mensual de tu plan.',
        code: usageResult.reason
      }, { status: 403 });
    }
    reservationId = usageResult.reservationId;

    const visitorId = "authenticated"; // mock for compatibility with old code that expects it

    const audioBuffer = Buffer.from(await audioFile.arrayBuffer());

    // Verificar duración (<= 35s) y presencia de voz antes de consumir Whisper
    try {
      const decoded = await decodeAudio(audioBuffer);
      const durationSec = decoded.sampleRate > 0 ? decoded.audio.length / decoded.sampleRate : 0;
      // Permitir hasta 2.5s de margen por latencia de MediaRecorder al autodetener en 60s
      if (durationSec > 62.5) {
        if (reservationId) await releaseAnalysisSlot(reservationId, userId);
        return NextResponse.json(
          { error: 'La grabación supera el máximo permitido de 60 segundos.' },
          { status: 400 }
        );
      }
      let peak = 0;
      for (let i = 0; i < decoded.audio.length; i++) {
        const abs = Math.abs(decoded.audio[i]);
        if (abs > peak) peak = abs;
      }
      if (peak < 0.003) {
        if (reservationId) await releaseAnalysisSlot(reservationId, userId);
        return NextResponse.json(
          { error: 'No se detectó voz en el audio. Verifica tu micrófono e inténtalo de nuevo.' },
          { status: 400 }
        );
      }
    } catch {
      // Si el formato no es decodificable localmente (ej. webm/opus), el límite de 2 MB protege el costo de Whisper
    }
    
    const result = await analyzeVoiceUseCase({
      audioBuffer,
      audioFileName: audioFile.name,
      exerciseContext: {
        id: 'diagnostico',
        title: 'Diagnóstico Inicial',
        goal: 'Establecer línea base',
        metrics: ['energyStability', 'wordsPerMinute']
      }
    });

    // El análisis vocal terminó correctamente: marcar reserva COMPLETED para que fallos posteriores de DB/HTTP no liberen el cupo
    await completeAnalysisSlot(reservationId, userId);

    const userState = await CoachingRepository.getUserCoachingState(userId);
    const sessionHistory = await CoachingRepository.getUserSessionHistory(userId);

    const coachingOutput = diagnoseAndPrescribeUseCase({
      userState,
      sessionHistory,
      metrics: result.metrics,
      authorityScore: result.authorityScore,
    });

    await CoachingRepository.saveUserCoachingState(coachingOutput.updatedUserState);
    await CoachingRepository.saveCoachingSession(coachingOutput.session);

    const finalScore = coachingOutput.communicationProfile.overallIndex;
    const finalLevel = finalScore >= 75 ? "HIGH" : finalScore >= 50 ? "MEDIUM" : "LOW";

    const simulateDbFailure = req.headers.get('x-simulate-db-failure') === 'true';

    const saveResult = await VoiceSessionStore.createSession({
      userId: userId,
      transcription: result.transcription,
      transcriptionWithSilences: result.transcriptionWithSilences,
      wordsPerMinute: result.metrics.wordsPerMinute,
      avgPauseDuration: result.metrics.avgPauseDuration,
      pauseCount: result.metrics.pauseCount,
      fillerCount: result.metrics.fillerCount,
      pitchVariation: result.metrics.pitchVariation,
      energyStability: result.metrics.energyStability,
      durationSeconds: result.durationSeconds,
      authorityLevel: finalLevel,
      authorityScore: finalScore,
      strengths: result.authorityScore.strengths,
      weaknesses: result.authorityScore.weaknesses,
      priorityAdjustment: result.authorityScore.priorityAdjustment,
      feedbackDiagnostico: coachingOutput.diagnosticProfile.behavioralSummary,
      feedbackLoQueSuma: result.feedback.lo_que_suma,
      feedbackLoQueResta: result.feedback.lo_que_resta,
      feedbackDecision: result.feedback.decision,
      feedbackPayoff: result.feedback.payoff,
      simulateDbFailure,
    });

    // 7. Diagnóstico 2 (Perfil Vocal Observado): evaluar los 8 arquetipos exclusivamente desde el audio
    // sin recibir bonificaciones ni sobrescribir el Perfil Declarado previo.
    const onboardingProfile = await prisma.onboardingProfile.findUnique({
      where: { userId },
    }).catch(() => null);

    const observedVoiceProfile = determineArchetypeFromVoice(result.metrics);
    const targetArchetype = observedVoiceProfile.archetype;
    const acousticComparison = observedVoiceProfile.comparison;

    const declaredArchetype =
      onboardingProfile?.interest && VOICE_ARCHETYPES[onboardingProfile.interest]
        ? VOICE_ARCHETYPES[onboardingProfile.interest]
        : null;

    // Recuperar respuestas previas si existen en CoachingRecord para extraer obstáculo y contexto comercial
    const latestOnboardingRecord = await prisma.coachingRecord.findFirst({
      where: {
        payload: { path: ['userId'], equals: userId },
      },
      orderBy: { createdAt: 'desc' },
    }).catch(() => null);

    const savedAnswers =
      (latestOnboardingRecord?.payload as Record<string, any> | null)?.answers || {};
    const declaredDiagnostic =
      Object.keys(savedAnswers).length > 0 ? evaluateDeclaredDiagnostic(savedAnswers) : null;

    const firstPractice =
      ARCHETYPE_FIRST_PRACTICES[targetArchetype.id] || ARCHETYPE_FIRST_PRACTICES.LIDER_MAGNETICO;

    const recommendedProduct = recommendProgramForProfile({
      observedArchetypeId: targetArchetype.id,
      declaredArchetypeId: declaredArchetype?.id,
      obstacleCode: declaredDiagnostic?.primaryObstacle.code,
      painContext: declaredDiagnostic?.commercialPriority.primaryPainContext,
    });

    await recordFunnelEvent({
      userId,
      sessionId: coachingOutput.session.id,
      eventName: 'VOICE_ANALYSIS_COMPLETED',
      metadata: {
        observedArchetypeId: targetArchetype.id,
        declaredArchetypeId: declaredArchetype?.id || null,
        matchScore: acousticComparison.matchScore,
        authorityScore: finalScore,
        recommendedProductId: recommendedProduct.id,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...result,
        authorityScore: {
          ...result.authorityScore,
          score: finalScore,
          level: finalLevel,
        },
        archetypeComparison: {
          targetArchetype: {
            id: targetArchetype.id,
            name: targetArchetype.name,
            code: targetArchetype.code,
            tagline: targetArchetype.tagline,
            themeColor: targetArchetype.themeColor,
            recommendedTrainingFocus: targetArchetype.recommendedTrainingFocus,
            actionablePrescription: targetArchetype.actionablePrescription,
          },
          declaredArchetype: declaredArchetype
            ? {
                id: declaredArchetype.id,
                name: declaredArchetype.name,
                code: declaredArchetype.code,
              }
            : null,
          aligned: declaredArchetype ? declaredArchetype.id === targetArchetype.id : null,
          primaryObstacle: declaredDiagnostic?.primaryObstacle || null,
          developmentNeeds: declaredDiagnostic?.developmentNeeds || [],
          firstPractice,
          recommendedProduct,
          allObservedScores: observedVoiceProfile.allScores,
          distancePercent: acousticComparison.distancePercent,
          matchScore: acousticComparison.matchScore,
          bottleneckDimension: acousticComparison.bottleneckDimension,
          wpmDelta: acousticComparison.wpmDelta,
          pauseDelta: acousticComparison.pauseDelta,
          pitchDelta: acousticComparison.pitchDelta,
          energyDelta: acousticComparison.energyDelta,
        },
        persistence: {
          persisted: saveResult.persisted,
          visitorId,
          databaseSessionId: saveResult.databaseSessionId,
        },
        metricExplanations: {
          fuerzaVocal: {
            title: "Volumen y Energía",
            valueFormatted: result.metrics.energyStability !== null ? `${Math.round(result.metrics.energyStability * 100)}%` : "N/A",
            explanation: "Mide si mantienes un buen volumen al hablar o si tu voz se apaga al final de las frases.",
            limitations: "Ocasionalmente, bajar la voz a propósito puede ser un recurso, pero por defecto buscamos que te escuchen bien."
          },
          dinamicaEntonacion: {
            title: "Expresividad y Tono",
            valueFormatted: result.metrics.pitchVariation !== null ? `${Math.round(result.metrics.pitchVariation)} Hz` : "N/A",
            explanation: "Mide si tu voz tiene melodía y cambios de tono para mantener la atención, o si suenas muy monótono.",
            limitations: "Si hay mucho ruido de fondo, a veces el escáner no logra medir bien tu tono exacto."
          },
          estabilidadEspectral: {
            title: "Claridad de la Voz",
            valueFormatted: result.metrics.spectralBand3Score != null ? `${result.metrics.spectralBand3Score}/100` : "N/A",
            explanation: "Mide si tu voz suena clara y nítida o si se percibe oscura o ahogada.",
            limitations: "Esta medición puede verse afectada por la calidad de tu micrófono o si estabas muy lejos de él."
          },
          ritmoHabla: {
            title: "Velocidad al Hablar",
            valueFormatted: `${result.metrics.wordsPerMinute} WPM`,
            explanation: "Calcula qué tan rápido hablas. Si vas muy rápido, la gente se pierde; si vas muy lento, se aburren.",
            limitations: "Depende de lo bien que el sistema de IA entienda todas tus palabras."
          }
        },
        coaching: {
          sessionId: coachingOutput.session.id,
          communicationProfile: coachingOutput.communicationProfile,
          diagnosticProfile: coachingOutput.diagnosticProfile,
          prescription: {
            ...coachingOutput.prescription,
            primaryExercise: {
              title: coachingOutput.prescription.exerciseTitle,
              explanation: coachingOutput.prescription.rationale,
              instruction: coachingOutput.prescription.instruction,
              customRoute: coachingOutput.prescription.customRoute,
            }
          },
          progressEvaluation: coachingOutput.progressEvaluation,
          adaptiveNextStep: coachingOutput.adaptiveNextStep,
        },
      },
    });
    } catch (innerErr) {
      if (reservationId) {
        await releaseAnalysisSlot(reservationId, userId);
      }
      throw innerErr;
    }
    }); // end withUserLock

  } catch (error: unknown) {
    console.error('[ANALYSIS] Error:', error);
    
    const message = error instanceof Error ? error.message : '';
    const noSpeechDetected = message.includes('No se detectó habla en la grabación')
      || message.includes('No se detectó voz en el audio')
      || message.includes('Whisper no detectó ningún contenido de audio');
    const insufficientSpeech = message.includes('habla útil') || message.includes('demasiado largo');

    if (noSpeechDetected) {
      return NextResponse.json(
        { error: 'No se detectó habla en la grabación. Asegúrate de hablar claramente y revisa tu micrófono.', code: 'NO_SPEECH_DETECTED' },
        { status: 422 }
      );
    }

    if (insufficientSpeech) {
      return NextResponse.json(
        { error: message, code: 'INVALID_SPEECH_DURATION' },
        { status: 422 }
      );
    }

    return NextResponse.json({ error: 'Error procesando el audio. Inténtalo nuevamente.' }, { status: 500 });
  }
}
