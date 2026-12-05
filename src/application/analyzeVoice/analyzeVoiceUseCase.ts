import { VoiceMetrics, extractMetrics } from '../../domain/voice/VoiceMetrics';
import { generateDynamicFeedback, DynamicFeedbackOutput } from '../../infrastructure/openai/feedback';
import { AuthorityScore, buildAuthorityScore } from '../../domain/authority/AuthorityScore';
import { analyzePitch } from '../../infrastructure/audio/PitchAnalysis';
import { analyzeSpectralCharacteristics, calculateRMSStability } from '../../infrastructure/audio/SpectralAnalysis';
import { extractVoiceSegmentsLocal } from '../../infrastructure/audio/LocalAudioAnalysis';

export type AnalyzeVoiceInput = {
  audioBuffer: Buffer;
  audioFileName?: string;
  userId?: string;
  exerciseContext?: {
    id: string;
    title: string;
    goal: string;
    metrics: string[];
  };
};

export type AnalyzeVoiceResult = {
  transcription: string;
  transcriptionWithSilences: string;
  metrics: VoiceMetrics;
  durationSeconds: number;
  authorityScore: AuthorityScore;
  feedback: DynamicFeedbackOutput;
};

/**
 * Orquestador de análisis vocal 100% local (sin IA / sin OpenAI).
 * Usa VAD por RMS + YIN (Pitch) + FFT (Timbre) + reglas deterministas.
 */
export async function analyzeVoiceUseCase({
  audioBuffer,
  exerciseContext
}: AnalyzeVoiceInput): Promise<AnalyzeVoiceResult> {
  // 1. Decodificar y segmentar voz localmente por energía RMS (sin Whisper)
  console.log('[ANALYZE] Running local RMS voice segmentation (AI disabled)...');
  const {
    float32Audio,
    sampleRate,
    duration,
    usefulSpeechSeconds,
    segments,
    timelineSummary,
  } = await extractVoiceSegmentsLocal(audioBuffer);

  // 2. Extraer métricas base de pausas y duración (sin transcripción IA)
  console.log('[ANALYZE] Extracting acoustic pause metrics...');
  const textMetrics = extractMetrics('', segments, duration);

  // 3. Analizar Entonación Real (Pitch)
  console.log('[ANALYZE] Analyzing pitch & intonation...');
  const pitchMetrics = await analyzePitch(audioBuffer, segments);

  // 4. Analizar Timbre Espectral y RMS
  console.log('[ANALYZE] Analyzing spectral characteristics and RMS...');
  let spectralMetrics = {
    spectralBand1Score: null as number | null,
    spectralBand2Score: null as number | null,
    spectralBand3Score: null as number | null,
  };
  let rmsStability: number | null = null;

  try {
    spectralMetrics = analyzeSpectralCharacteristics(float32Audio, sampleRate);
    rmsStability = calculateRMSStability(float32Audio, sampleRate, segments);
  } catch (err) {
    console.warn('[ANALYZE] Failed to analyze spectral characteristics:', err);
  }

  textMetrics.energyStability = rmsStability;
  textMetrics.pitchVariation = pitchMetrics.pitchRange;

  const metrics: VoiceMetrics = {
    ...textMetrics,
    ...pitchMetrics,
    ...spectralMetrics,
  };

  // 5. Calcular score de autoridad usando los segundos de habla efectiva (no la duración total)
  console.log('[ANALYZE] Calculating deterministic authority score...');
  const authorityScore = buildAuthorityScore(metrics, usefulSpeechSeconds);

  // 6. Generar feedback determinista (sin GPT)
  console.log('[ANALYZE] Generating deterministic acoustic feedback...');
  const feedback = await generateDynamicFeedback({
    transcript: '',
    metrics,
    authorityScore,
    exerciseContext,
  });

  console.log('[ANALYZE] Local acoustic analysis complete!');

  return {
    transcription: '',
    transcriptionWithSilences: timelineSummary,
    metrics,
    durationSeconds: duration,
    authorityScore,
    feedback,
  };
}
