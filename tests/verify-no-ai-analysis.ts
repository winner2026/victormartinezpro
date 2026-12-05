import assert from 'node:assert/strict';
import { analyzeVoiceUseCase } from '../src/application/analyzeVoice/analyzeVoiceUseCase';
import { extractVoiceSegmentsLocal } from '../src/infrastructure/audio/LocalAudioAnalysis';

function createWavBuffer(samples: Float32Array, sampleRate = 16000): Buffer {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = samples.length * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(bitsPerSample, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  return buffer;
}

function buildSpeechWav(totalSeconds: number, speechSeconds: number, sampleRate = 16000): Buffer {
  const samples = new Float32Array(sampleRate * totalSeconds);
  // Generamos bloques continuos de habla hasta completar speechSeconds (con una pausa de 0.8s en el medio)
  const block1End = Math.min(speechSeconds / 2, totalSeconds - 1);
  const block2Start = block1End + 0.8;
  const block2Duration = Math.max(0, speechSeconds - block1End);

  for (let i = 0; i < Math.floor(block1End * sampleRate); i++) {
    const t = i / sampleRate;
    samples[i] = 0.35 * Math.sin(2 * Math.PI * 140 * t);
  }
  const b2EndSample = Math.min(samples.length, Math.floor((block2Start + block2Duration) * sampleRate));
  for (let i = Math.floor(block2Start * sampleRate); i < b2EndSample; i++) {
    const t = i / sampleRate;
    samples[i] = 0.33 * Math.sin(2 * Math.PI * 135 * t);
  }

  return createWavBuffer(samples, sampleRate);
}

async function run() {
  delete process.env.OPENAI_API_KEY;

  // 1. 15s de voz -> Rechazado (<20s útiles)
  await assert.rejects(
    () => extractVoiceSegmentsLocal(buildSpeechWav(16, 15)),
    /habla útil/
  );
  console.log('1) 15s de voz -> Rechazado: OK');

  // 2. 19s de voz -> Rechazado (<20s útiles)
  await assert.rejects(
    () => extractVoiceSegmentsLocal(buildSpeechWav(20, 19)),
    /habla útil/
  );
  console.log('2) 19s de voz -> Rechazado: OK');

  // 3. 20s de voz -> Aceptado (usamos 20.4s de voz para absorber bordes de ventana de 50ms)
  const res20 = await extractVoiceSegmentsLocal(buildSpeechWav(22, 20.4));
  assert.ok(res20.usefulSpeechSeconds >= 20, `Esperado >=20s, obtuvo ${res20.usefulSpeechSeconds}`);
  console.log(`3) 20s de voz -> Aceptado (${res20.usefulSpeechSeconds}s útiles): OK`);

  // 4. 30s de voz -> Aceptado (flujo completo analyzeVoiceUseCase sin IA)
  const res30 = await analyzeVoiceUseCase({
    audioBuffer: buildSpeechWav(32, 30),
    audioFileName: '30s.wav',
  });
  assert.equal(res30.durationSeconds, 32);
  assert.ok(res30.feedback.payoff.includes('sin IA'));
  console.log(`4) 30s de voz -> Aceptado (score=${res30.authorityScore.score}): OK`);

  // 5. 60s de voz -> Aceptado (58s útiles => confidence 1.0)
  const res60Full = await analyzeVoiceUseCase({
    audioBuffer: buildSpeechWav(60, 58),
    audioFileName: '60s-full.wav',
  });
  assert.equal(res60Full.durationSeconds, 60);
  assert.equal(res60Full.authorityScore.confidence, 1.0);
  console.log(`5) 60s de archivo con 58s de voz -> Aceptado (confidence=${res60Full.authorityScore.confidence}): OK`);

  // 5b. 60s de archivo con 20.4s de voz -> confidence 0.85 (NO 1.0)
  const res60Sparse = await analyzeVoiceUseCase({
    audioBuffer: buildSpeechWav(60, 20.4),
    audioFileName: '60s-sparse.wav',
  });
  assert.equal(res60Sparse.durationSeconds, 60);
  assert.equal(res60Sparse.authorityScore.confidence, 0.85);
  console.log(`5b) 60s de archivo con 20.4s de voz -> confidence=${res60Sparse.authorityScore.confidence} (usa habla útil): OK`);

  // 6. 60s de archivo con solo 15s de voz -> Rechazado
  await assert.rejects(
    () => extractVoiceSegmentsLocal(buildSpeechWav(60, 15)),
    /habla útil/
  );
  console.log('6) 60s de archivo con 15s de voz -> Rechazado: OK');

  // 7. 61s de archivo -> Rechazado (>60s)
  await assert.rejects(
    () => extractVoiceSegmentsLocal(buildSpeechWav(61, 30)),
    /demasiado largo/
  );
  console.log('7) 61s de archivo -> Rechazado (>60s): OK');

  // 8. Audio silencioso -> Rechazado
  await assert.rejects(
    () => extractVoiceSegmentsLocal(createWavBuffer(new Float32Array(16000 * 25))),
    /No se detectó voz/
  );
  console.log('8) Audio silencioso -> Rechazado: OK');
}

run().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
