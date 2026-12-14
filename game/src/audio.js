// Winter River — WebAudio plucks and splashes, no audio files.
window.WR = window.WR || {};

WR.audio = { ctx: null, muted: false };

WR.audioInit = function () {
  if (WR.audio.ctx) return;
  try { WR.audio.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* silent */ }
};

WR.pluck = function (freq, dur, gain) {
  const a = WR.audio;
  if (!a.ctx || a.muted) return;
  const t0 = a.ctx.currentTime;
  const osc = a.ctx.createOscillator(), g = a.ctx.createGain();
  osc.type = "triangle"; osc.frequency.value = freq;
  g.gain.setValueAtTime(gain || 0.12, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + (dur || 0.7));
  osc.connect(g); g.connect(a.ctx.destination);
  osc.start(t0); osc.stop(t0 + (dur || 0.7));
};

WR.splash = function (big) {
  const a = WR.audio;
  if (!a.ctx || a.muted) return;
  const t0 = a.ctx.currentTime;
  const len = a.ctx.sampleRate * (big ? 0.5 : 0.28);
  const buf = a.ctx.createBuffer(1, len, a.ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.ctx.createBufferSource(); src.buffer = buf;
  const filter = a.ctx.createBiquadFilter();
  filter.type = "lowpass"; filter.frequency.value = big ? 900 : 1400;
  const g = a.ctx.createGain(); g.gain.value = big ? 0.22 : 0.12;
  src.connect(filter); filter.connect(g); g.connect(a.ctx.destination);
  src.start(t0);
};

WR.catchChime = function (rarity) {
  const scale = [523.25, 587.33, 659.25, 783.99, 880];
  const notes = rarity === "legend" ? 5 : rarity === "rare" ? 4 : 3;
  for (let i = 0; i < notes; i++) {
    setTimeout(function () { WR.pluck(scale[i], 0.9, 0.11); }, i * 110);
  }
};
