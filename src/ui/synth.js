// Sintesi dei suoni con WebAudio. Lavora su qualunque contesto audio, quindi anche
// su OfflineAudioContext quando si vuole misurare un brano senza ascoltarlo.
//
// Un suono è una lista di strati:
//   tone  { from, to, start, duration, wave, volume }        frequenze in Hz, tempi in secondi
//   noise { noise: 'lowpass' | 'highpass' | 'bandpass', frequency, start, duration, volume }

const SILENCE = 0.0001; // le rampe esponenziali non possono arrivare a zero
const DEFAULT_ATTACK_SECONDS = 0.008;
const NOISE_SECONDS = 1;

const noiseBuffers = new WeakMap();

export const tone = (from, to, start, duration, wave = 'square', volume = 0.25) =>
  ({ from, to, start, duration, wave, volume });

export const noise = (filter, frequency, start, duration, volume) =>
  ({ noise: filter, frequency, start, duration, volume });

/** Il fruscio si calcola una volta per contesto e poi si riusa. */
function noiseBufferFor(context) {
  if (!noiseBuffers.has(context)) {
    const buffer = context.createBuffer(1, context.sampleRate * NOISE_SECONDS, context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;
    noiseBuffers.set(context, buffer);
  }
  return noiseBuffers.get(context);
}

function createPluckEnvelope(context, volume, startAt, duration, attack = DEFAULT_ATTACK_SECONDS) {
  const envelope = context.createGain();
  envelope.gain.setValueAtTime(SILENCE, startAt);
  envelope.gain.exponentialRampToValueAtTime(volume, startAt + attack);
  envelope.gain.exponentialRampToValueAtTime(SILENCE, startAt + Math.max(duration, attack * 2));
  return envelope;
}

function createHeldEnvelope(context, volume, startAt, duration, attack) {
  const envelope = context.createGain();
  const rise = Math.min(attack, duration / 2);
  const release = Math.min(0.08, duration / 4);
  envelope.gain.setValueAtTime(0, startAt);
  envelope.gain.linearRampToValueAtTime(volume, startAt + rise);
  envelope.gain.setValueAtTime(volume, startAt + duration - release);
  envelope.gain.linearRampToValueAtTime(0, startAt + duration);
  return envelope;
}

function playNoise(context, layer, startAt, output) {
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  source.buffer = noiseBufferFor(context);
  filter.type = layer.noise;
  filter.frequency.value = layer.frequency;
  const envelope = createPluckEnvelope(context, layer.volume, startAt, layer.duration, 0.002);
  source.connect(filter).connect(envelope).connect(output);
  source.start(startAt);
  source.stop(startAt + layer.duration);
}

function playTone(context, layer, startAt, output) {
  const oscillator = context.createOscillator();
  oscillator.type = layer.wave;
  oscillator.frequency.setValueAtTime(layer.from, startAt);
  oscillator.frequency.exponentialRampToValueAtTime(layer.to, startAt + layer.duration);
  const envelope = createPluckEnvelope(context, layer.volume, startAt, layer.duration);
  oscillator.connect(envelope).connect(output);
  oscillator.start(startAt);
  oscillator.stop(startAt + layer.duration);
}

export function playSoundLayers(context, layers, startAt, output) {
  for (const layer of layers) {
    const play = layer.noise ? playNoise : playTone;
    play(context, layer, startAt + layer.start, output);
  }
}

/** Suona una nota. `vibrato` è l'oscillatore lento condiviso dallo strumento, oppure null. */
export function playNote(context, { frequency, duration, instrument, vibrato }, startAt, output) {
  const oscillator = context.createOscillator();
  oscillator.type = instrument.wave;
  oscillator.frequency.value = frequency;
  vibrato?.connect(oscillator.detune);
  const createEnvelope = instrument.isHeld ? createHeldEnvelope : createPluckEnvelope;
  const ringing = duration * (instrument.ringing ?? 1);
  const envelope = createEnvelope(context, instrument.volume, startAt, ringing, instrument.attack);
  oscillator.connect(envelope).connect(output);
  oscillator.start(startAt);
  oscillator.stop(startAt + ringing);
  if (vibrato) oscillator.onended = () => vibrato.disconnect(oscillator.detune);
}
