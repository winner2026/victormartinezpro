import { decodeAudio } from './PitchAnalysis';
import type { TranscriptionSegment } from '../openai/transcription';

export interface LocalAudioSegmentationResult {
  float32Audio: Float32Array;
  sampleRate: number;
  duration: number;
  usefulSpeechSeconds: number;
  segments: TranscriptionSegment[];
  timelineSummary: string;
}

export const MAX_AUDIO_DURATION_SECONDS = 60;
export const MAX_AUDIO_TOLERANCE_SECONDS = 2.5;
export const MIN_USEFUL_SPEECH_SECONDS = 20;
const FRAME_DURATION_SEC = 0.05; // 50ms
const MIN_GAP_TO_SPLIT_SEC = 0.18;
const MIN_SEGMENT_DURATION_SEC = 0.12;

/**
 * Segmentación vocal local por energía RMS (sin IA / sin Whisper).
 * Detecta bloques de habla y pausas directamente sobre el audio decodificado.
 */
export async function extractVoiceSegmentsLocal(
  audioBuffer: Buffer
): Promise<LocalAudioSegmentationResult> {
  const { audio: rawFloat32Audio, sampleRate } = await decodeAudio(audioBuffer);

  if (!sampleRate || sampleRate <= 0 || rawFloat32Audio.length === 0) {
    throw new Error('No se detectó habla en la grabación. Asegúrate de hablar claramente y revisa tu micrófono.');
  }

  const rawDuration = rawFloat32Audio.length / sampleRate;
  if (rawDuration > MAX_AUDIO_DURATION_SECONDS + MAX_AUDIO_TOLERANCE_SECONDS) {
    throw new Error(
      `El audio es demasiado largo (${Math.round(rawDuration)}s). Máximo permitido: ${MAX_AUDIO_DURATION_SECONDS}s.`
    );
  }

  // Si el navegador entregó entre 60.0s y 62.5s por latencia de cierre de MediaRecorder, recortar a 60.0s exactos
  const maxSamples = Math.floor(MAX_AUDIO_DURATION_SECONDS * sampleRate);
  const float32Audio = rawFloat32Audio.length > maxSamples ? rawFloat32Audio.subarray(0, maxSamples) : rawFloat32Audio;
  const duration = float32Audio.length / sampleRate;

  let peak = 0;
  for (let i = 0; i < float32Audio.length; i++) {
    const abs = Math.abs(float32Audio[i]);
    if (abs > peak) peak = abs;
  }

  if (peak < 0.003) {
    throw new Error('No se detectó voz en el audio. Verifica tu micrófono e inténtalo de nuevo.');
  }

  const frameSize = Math.max(1, Math.floor(sampleRate * FRAME_DURATION_SEC));
  const frameRms: number[] = [];

  for (let start = 0; start < float32Audio.length; start += frameSize) {
    const end = Math.min(start + frameSize, float32Audio.length);
    let sumSq = 0;
    for (let i = start; i < end; i++) {
      sumSq += float32Audio[i] * float32Audio[i];
    }
    frameRms.push(Math.sqrt(sumSq / (end - start)));
  }

  // Umbral adaptativo basado en la distribución de energía por frames (inmune a picos aislados y ganancia del mic)
  const sortedRms = [...frameRms].sort((a, b) => a - b);
  const percentile = (arr: number[], p: number): number => {
    if (arr.length === 0) return 0;
    const idx = Math.min(arr.length - 1, Math.max(0, Math.floor(p * (arr.length - 1))));
    return arr[idx];
  };

  const lowRef = percentile(sortedRms, 0.15);
  const highRef = percentile(sortedRms, 0.85);
  const meanRms = frameRms.reduce((acc, v) => acc + v, 0) / Math.max(1, frameRms.length);
  const varianceRms =
    frameRms.reduce((acc, v) => acc + (v - meanRms) * (v - meanRms), 0) / Math.max(1, frameRms.length);
  const cvRms = meanRms > 0 ? Math.sqrt(varianceRms) / meanRms : 0;

  if (highRef < 0.002) {
    throw new Error('No se detectó voz en el audio. Verifica tu micrófono e inténtalo de nuevo.');
  }

  // Ruido estacionario continuo sin modulación de habla (ej. ventilador o aire acondicionado sin voz)
  if (cvRms < 0.16 && highRef / Math.max(lowRef, 1e-6) < 1.65) {
    throw new Error('No se detectó habla en la grabación. Asegúrate de hablar claramente y revisa tu micrófono.');
  }

  const noiseFloor = Math.max(0.0015, lowRef);
  const dynamicThreshold = noiseFloor + (highRef - noiseFloor) * 0.22;
  const rmsThreshold = Math.max(
    0.0035,
    Math.min(highRef * 0.45, Math.max(noiseFloor * 1.8, dynamicThreshold))
  );

  const rawIntervals: Array<{ start: number; end: number }> = [];
  let activeStart: number | null = null;

  for (let i = 0; i < frameRms.length; i++) {
    const t = i * FRAME_DURATION_SEC;
    if (frameRms[i] >= rmsThreshold) {
      if (activeStart === null) {
        activeStart = t;
      }
    } else if (activeStart !== null) {
      rawIntervals.push({ start: activeStart, end: Math.min(t, duration) });
      activeStart = null;
    }
  }

  if (activeStart !== null) {
    rawIntervals.push({ start: activeStart, end: duration });
  }

  // Unir micro-cortes menores a MIN_GAP_TO_SPLIT_SEC
  const merged: Array<{ start: number; end: number }> = [];
  for (const interval of rawIntervals) {
    if (merged.length === 0) {
      merged.push({ ...interval });
      continue;
    }
    const prev = merged[merged.length - 1];
    if (interval.start - prev.end < MIN_GAP_TO_SPLIT_SEC) {
      prev.end = interval.end;
    } else {
      merged.push({ ...interval });
    }
  }

  // Filtrar ruidos breves
  const validIntervals = merged.filter(
    (item) => item.end - item.start >= MIN_SEGMENT_DURATION_SEC
  );

  if (validIntervals.length === 0) {
    throw new Error('No se detectó habla en la grabación. Asegúrate de hablar claramente y revisa tu micrófono.');
  }

  const segments: TranscriptionSegment[] = validIntervals.map((item, idx) => ({
    id: idx,
    start: Number(item.start.toFixed(2)),
    end: Number(item.end.toFixed(2)),
    text: '',
  }));

  // Sumar habla útil uniendo intervalos para no contar dos veces ninguna superposición
  const sorted = [...segments].sort((a, b) => a.start - b.start);
  let usefulSpeechSeconds = 0;
  let mergedStart = -1;
  let mergedEnd = -1;
  for (const seg of sorted) {
    if (mergedStart < 0) {
      mergedStart = seg.start;
      mergedEnd = seg.end;
    } else if (seg.start <= mergedEnd) {
      mergedEnd = Math.max(mergedEnd, seg.end);
    } else {
      usefulSpeechSeconds += mergedEnd - mergedStart;
      mergedStart = seg.start;
      mergedEnd = seg.end;
    }
  }
  if (mergedStart >= 0) {
    usefulSpeechSeconds += mergedEnd - mergedStart;
  }
  usefulSpeechSeconds = Number(usefulSpeechSeconds.toFixed(2));

  if (usefulSpeechSeconds < MIN_USEFUL_SPEECH_SECONDS) {
    throw new Error(
      `Se detectaron ${usefulSpeechSeconds.toFixed(1)}s de habla útil. Habla al menos ${MIN_USEFUL_SPEECH_SECONDS} segundos para obtener un análisis fiable.`
    );
  }

  const timelineParts: string[] = [];
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    timelineParts.push(`[Voz ${seg.start.toFixed(1)}s–${seg.end.toFixed(1)}s]`);
    if (i < segments.length - 1) {
      const gap = segments[i + 1].start - seg.end;
      if (gap > 0.7) {
        timelineParts.push(`[pausa ${gap.toFixed(1)}s]`);
      }
    }
  }

  return {
    float32Audio,
    sampleRate,
    duration: Number(duration.toFixed(2)),
    usefulSpeechSeconds,
    segments,
    timelineSummary: timelineParts.join(' '),
  };
}
