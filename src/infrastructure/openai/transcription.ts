import { extractVoiceSegmentsLocal } from "../audio/LocalAudioAnalysis";

export type TranscriptionSegment = {
  id: number;
  start: number;
  end: number;
  text: string;
};

export type TranscriptionResult = {
  text: string;
  segments: TranscriptionSegment[];
  duration: number;
};

/**
 * Transcripción IA (Whisper) desactivada.
 * Delega en segmentación acústica local (sin llamadas a OpenAI ni consumo de API).
 */
export async function transcribeAudio(
  audio: Buffer,
  _uploadName?: string
): Promise<TranscriptionResult> {
  const local = await extractVoiceSegmentsLocal(audio);
  return {
    text: "",
    segments: local.segments,
    duration: local.duration,
  };
}
