// The sound: nothing is loaded, everything is grown in the browser.
// A low pad of two slow sines hums under the night, a soft chime marks a
// ring settling, and the whole of it quiets as the dimmer deepens.
// Audio only starts on a player's gesture, as browsers require; if the
// browser refuses audio entirely, the game plays on in silence.

export function createAudio() {
  return {
    context: null,
    master: null,
    padGain: null,
    breathGain: null,
    started: false,
    muted: false,
  };
}

function buildPad(audio) {
  const ctx = audio.context;
  const padGain = ctx.createGain();
  padGain.gain.value = 0;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 620;
  filter.Q.value = 0.4;
  padGain.connect(filter);
  filter.connect(audio.master);

  // Two low voices a fifth apart, barely beating against each other.
  const voices = [
    { frequency: 110.0, type: 'sine', gain: 0.5 },
    { frequency: 164.81, type: 'sine', gain: 0.32 },
    { frequency: 220.0, type: 'triangle', gain: 0.1 },
  ];
  for (const voice of voices) {
    const oscillator = ctx.createOscillator();
    oscillator.type = voice.type;
    oscillator.frequency.value = voice.frequency;
    oscillator.detune.value = voice.type === 'sine' ? 3 : -4;
    const voiceGain = ctx.createGain();
    voiceGain.gain.value = voice.gain;
    oscillator.connect(voiceGain);
    voiceGain.connect(padGain);
    oscillator.start();
  }

  // A slow swell, one rise and fall every sixteen seconds.
  const swell = ctx.createOscillator();
  swell.frequency.value = 1 / 16;
  const swellGain = ctx.createGain();
  swellGain.gain.value = 0.18;
  swell.connect(swellGain);
  swellGain.connect(padGain.gain);
  swell.start();

  audio.padGain = padGain;
  audio.breathGain = ctx.createGain();
  audio.breathGain.gain.value = 0;
  audio.breathGain.connect(audio.master);
}

/** Start the sound. Safe to call on every gesture; it only starts once. */
export function startAudio(audio) {
  if (audio.started) {
    if (audio.context && audio.context.state === 'suspended') audio.context.resume().catch(() => {});
    return;
  }
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    audio.context = new AudioContextClass();
    audio.master = audio.context.createGain();
    audio.master.gain.value = audio.muted ? 0 : 1;
    audio.master.connect(audio.context.destination);
    buildPad(audio);
    audio.started = true;
    if (audio.context.state === 'suspended') audio.context.resume().catch(() => {});
    const now = audio.context.currentTime;
    audio.padGain.gain.setTargetAtTime(0.055, now, 2.5);
  } catch {
    audio.started = false;
  }
}

/** Follow the dimmer: the pad sinks from a hum to almost nothing. */
export function setQuiet(audio, dimLevel) {
  if (!audio.started || !audio.padGain) return;
  try {
    const level = 0.055 * (1 - dimLevel * 0.82);
    audio.padGain.gain.setTargetAtTime(Math.max(0.006, level), audio.context.currentTime, 1.2);
  } catch {
    // The night goes on quietly without it.
  }
}

/** A soft two-note chime for a ring settling. */
export function playChime(audio) {
  if (!audio.started || audio.muted) return;
  try {
    const ctx = audio.context;
    const notes = [
      { frequency: 659.25, at: 0 },
      { frequency: 987.77, at: 0.22 },
    ];
    for (const note of notes) {
      const oscillator = ctx.createOscillator();
      oscillator.type = 'sine';
      oscillator.frequency.value = note.frequency;
      const gain = ctx.createGain();
      const start = ctx.currentTime + note.at;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.11, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.4);
      oscillator.connect(gain);
      gain.connect(audio.master);
      oscillator.start(start);
      oscillator.stop(start + 2.6);
    }
  } catch {
    // Silence is also a fine answer.
  }
}

/** A slow swell that follows the breathing circle: in with the inhale. */
export function setBreathSwell(audio, amount) {
  if (!audio.started || !audio.breathGain) return;
  try {
    audio.breathGain.gain.setTargetAtTime(0.05 * amount, audio.context.currentTime, 0.8);
  } catch {
    // Silence is also a fine answer.
  }
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  if (audio.started && audio.master) {
    try {
      audio.master.gain.setTargetAtTime(audio.muted ? 0 : 1, audio.context.currentTime, 0.2);
    } catch {
      // Silence is also a fine answer.
    }
  }
  return audio.muted;
}
