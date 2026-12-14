// Winter River — casting, bobber, bite window and line-tension reeling.
window.WR = window.WR || {};

// Cast power 0..1 maps to a landing spot: farther right = deeper, rarer fish.
WR.castTarget = function (power) {
  return { x: 600 + power * 560, y: WR.WATER_Y + 96 + power * 150, depth01: power };
};

// Tension model: holding reel raises tension, fish surges spike it,
// easing off lets it fall. Safe band keeps the fish coming in.
WR.TENSION_SAFE = [0.32, 0.78];

WR.updateReel = function (st, dt, reeling, rng) {
  const fight = st.catch.fish.species.fight;
  st.surgeT -= dt;
  if (st.surgeT <= 0) {
    st.surge = rng() < 0.62 ? (0.5 + rng() * 0.9) * fight : 0;
    st.surgeT = 0.7 + rng() * 1.5;
    st.surgeWarn = st.surge > 0 ? 0.45 : 0;
  }
  if (st.surgeWarn > 0) st.surgeWarn -= dt;
  const surgeForce = st.surgeWarn <= 0 ? st.surge : 0;
  if (reeling) st.tension += (0.55 + surgeForce * 0.75) * dt;
  else st.tension -= (0.62 - surgeForce * 0.3) * dt;
  st.tension = Math.max(0, Math.min(1.12, st.tension));
  const inBand = st.tension >= WR.TENSION_SAFE[0] && st.tension <= WR.TENSION_SAFE[1];
  if (reeling && st.tension < 0.92) st.progress += dt * (inBand ? 0.16 : 0.085) / fight;
  if (!reeling && st.tension < 0.18) st.progress -= dt * 0.03;
  st.progress = Math.max(0, Math.min(1, st.progress));
  if (st.tension >= 1) return "snap";
  if (st.progress >= 1) return "landed";
  return "fighting";
};

WR.drawLineAndBobber = function (ctx, tip, bob, t, taut) {
  ctx.strokeStyle = taut ? "rgba(250,244,220,.95)" : "rgba(240,238,226,.75)";
  ctx.lineWidth = taut ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  if (taut) ctx.lineTo(bob.x, bob.y);
  else ctx.quadraticCurveTo((tip.tipX + bob.x) / 2, Math.max(tip.tipY, bob.y) + 46, bob.x, bob.y);
  ctx.stroke();
  // red-white bobber
  ctx.save();
  ctx.translate(bob.x, bob.y + Math.sin(t * 2.4) * 2);
  ctx.fillStyle = "#e8e2d2";
  ctx.beginPath(); ctx.ellipse(0, 2, 7, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#c94f2e";
  ctx.beginPath(); ctx.ellipse(0, -3, 7, 6, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a3320"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, -17); ctx.stroke();
  ctx.restore();
};

// Vertical tension gauge with the safe band painted green.
WR.drawTensionGauge = function (ctx, x, y, h, tension, warn) {
  ctx.fillStyle = "rgba(10,30,38,.72)";
  ctx.beginPath(); ctx.roundRect(x - 16, y - 34, 64, h + 66, 12); ctx.fill();
  ctx.fillStyle = "#e8f0ea";
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("TENSION", x + 16, y - 14);
  ctx.fillText("张力", x + 16, y + h + 24);
  const grad = ctx.createLinearGradient(0, y + h, 0, y);
  grad.addColorStop(0, "#5b8fa8"); grad.addColorStop(0.45, "#69b98a");
  grad.addColorStop(0.78, "#e8c46a"); grad.addColorStop(1, "#d95f43");
  ctx.fillStyle = "rgba(255,255,255,.14)";
  ctx.beginPath(); ctx.roundRect(x, y, 32, h, 8); ctx.fill();
  ctx.fillStyle = grad;
  const fillH = Math.min(1, tension) * h;
  ctx.beginPath(); ctx.roundRect(x, y + h - fillH, 32, fillH, 8); ctx.fill();
  // safe band outline
  ctx.strokeStyle = "rgba(190,255,205,.95)"; ctx.lineWidth = 2.4;
  const bandTop = y + h * (1 - WR.TENSION_SAFE[1]);
  const bandH = h * (WR.TENSION_SAFE[1] - WR.TENSION_SAFE[0]);
  ctx.strokeRect(x - 3, bandTop, 38, bandH);
  if (warn > 0) {
    ctx.fillStyle = "#ffd968";
    ctx.font = "bold 20px Georgia, serif";
    ctx.fillText("!", x + 16, y - 42);
  }
};

// Horizontal cast-power meter with a sweet-spot zone.
WR.drawPowerMeter = function (ctx, x, y, w, power) {
  ctx.fillStyle = "rgba(10,30,38,.72)";
  ctx.beginPath(); ctx.roundRect(x - 18, y - 40, w + 36, 92, 14); ctx.fill();
  ctx.fillStyle = "#e8f0ea";
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("CAST POWER  抛竿", x, y - 14);
  ctx.fillStyle = "rgba(255,255,255,.15)";
  ctx.beginPath(); ctx.roundRect(x, y, w, 22, 10); ctx.fill();
  ctx.fillStyle = "rgba(105,185,138,.55)";
  ctx.fillRect(x + w * 0.62, y, w * 0.3, 22);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, "#69b98a"); grad.addColorStop(0.7, "#e8c46a"); grad.addColorStop(1, "#d95f43");
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y, Math.max(10, w * power), 22, 10); ctx.fill();
  ctx.fillStyle = "#cfe0da";
  ctx.font = "13px Georgia, serif";
  ctx.fillText("farther cast = deeper water, rarer fish", x, y + 44);
};
