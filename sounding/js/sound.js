// The hammer thud, followed by the real recording from one listener played out loud.
{
let audio = null;
let isOn = true;

function getAudio() {
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!AudioEngine) return null;
  audio = audio || new AudioEngine();
  audio.resume();
  return audio;
}

function playThud() {
  const engine = isOn && getAudio();
  if (!engine) return;
  const tone = engine.createOscillator();
  const volume = engine.createGain();
  const start = engine.currentTime;
  tone.frequency.setValueAtTime(170, start);
  tone.frequency.exponentialRampToValueAtTime(45, start + 0.18);
  volume.gain.setValueAtTime(0.6, start);
  volume.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
  tone.connect(volume).connect(engine.destination);
  tone.start(start);
  tone.stop(start + 0.26);
}

function playTrace(trace, loudest) {
  const engine = isOn && getAudio();
  if (!engine || loudest === 0) return;
  const samplesPerPoint = Physics.SAMPLE_TIME * engine.sampleRate;
  const buffer = engine.createBuffer(1, Math.floor((trace.length - 1) * samplesPerPoint), engine.sampleRate);
  const output = buffer.getChannelData(0);
  for (let i = 0; i < output.length; i++) {
    const position = i / samplesPerPoint;
    const point = Math.floor(position);
    const part = position - point;
    output[i] = ((trace[point] * (1 - part) + trace[point + 1] * part) / loudest) * 0.5;
  }
  const player = engine.createBufferSource();
  player.buffer = buffer;
  player.connect(engine.destination);
  player.start();
}

function toggle() {
  isOn = !isOn;
  return isOn;
}

globalThis.Sound = { playThud, playTrace, toggle };
}
