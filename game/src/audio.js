// Sunny Plot — small synthesized sounds, WebAudio only, no files.
// Every sound is a few oscillators started and stopped in code, so the
// game loads nothing over the network and works offline.

let audioCtx = null;
let audioOn = true;

// Lazily create the context on the first user gesture (browsers block
// audio before one). Safe to call any time.
function ensureAudio() {
  if (audioCtx) return audioCtx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AC();
  } catch (e) {
    audioCtx = null;
  }
  return audioCtx;
}

// One short tone: frequency, seconds long, at this volume.
function blip(freq, seconds, volume, type) {
  if (!audioOn) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume || 0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + seconds);
}

// A soft thud when a seed goes into the soil.
function soundPlant() {
  blip(220, 0.12, 0.14, 'triangle');
  blip(160, 0.14, 0.1, 'sine');
}

// A falling sprinkle when a bed is watered.
function soundWater() {
  blip(880, 0.08, 0.07, 'sine');
  setTimeout(() => blip(660, 0.08, 0.07, 'sine'), 70);
  setTimeout(() => blip(520, 0.1, 0.07, 'sine'), 140);
}

// A happy little arpeggio when a crop is harvested.
function soundHarvest() {
  blip(523, 0.09, 0.12, 'triangle');
  setTimeout(() => blip(659, 0.09, 0.12, 'triangle'), 80);
  setTimeout(() => blip(784, 0.14, 0.12, 'triangle'), 160);
}

// A bright ding when coins land at the market stall.
function soundCoins() {
  blip(1046, 0.1, 0.1, 'square');
  setTimeout(() => blip(1318, 0.16, 0.1, 'square'), 90);
}

// A gentle chime when a day ends.
function soundDayEnd() {
  blip(392, 0.2, 0.1, 'sine');
  setTimeout(() => blip(523, 0.3, 0.1, 'sine'), 150);
}

// A dull buzz when an action cannot happen (no seeds, no coins).
function soundNope() {
  blip(140, 0.15, 0.1, 'sawtooth');
}

// Toggle all sound on or off.
function toggleSound() {
  audioOn = !audioOn;
  return audioOn;
}
