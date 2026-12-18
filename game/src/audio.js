let ctx = null;
let muted = false;
let loopTimer = null;
let loopStarted = false;

function ensure() {
  if (ctx) return ctx;
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  return ctx;
}

export function setMuted(v) { muted = v; try { localStorage.setItem('lantern-court.mute.v1', v ? '1' : '0'); } catch {} if (muted && ctx) ctx.suspend(); if (!muted && ctx) ctx.resume(); }
export function isMuted() { return muted; }
export function initMuteFromStorage() { try { muted = localStorage.getItem('lantern-court.mute.v1') === '1'; } catch {} }

function tone(freq, dur, type = 'sine', gain = 0.12, delay = 0) {
  if (muted) return;
  const c = ensure(); if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.value = 0;
  o.connect(g); g.connect(c.destination);
  const t = c.currentTime + delay;
  g.gain.linearRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export function playCard() { tone(520, 0.08, 'triangle', 0.1); tone(780, 0.06, 'sine', 0.06, 0.05); }
export function playHit() { tone(180, 0.12, 'sawtooth', 0.12); }
export function playHeal() { tone(660, 0.12, 'sine', 0.1); tone(880, 0.1, 'sine', 0.08, 0.08); }
export function playWin() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, 'triangle', 0.12, i * 0.12));
}
export function playLose() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, 0.25, 'sawtooth', 0.1, i * 0.15));
}
export function playPoison() { tone(220, 0.1, 'square', 0.06); }

export function startPluckLoop() {
  if (loopStarted) return;
  loopStarted = true;
  const notes = [262, 294, 330, 392, 440, 392, 330, 294];
  let i = 0;
  function tick() {
    if (muted) { loopTimer = setTimeout(tick, 1200); return; }
    const c = ensure();
    if (c) tone(notes[i % notes.length], 0.35, 'triangle', 0.05);
    i++;
    loopTimer = setTimeout(tick, 420);
  }
  tick();
}