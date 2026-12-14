// Winter River — the river scene: dusk sky, ink mountains, snow, raft, fisher.
window.WR = window.WR || {};

WR.W = 1280; WR.H = 800; WR.WATER_Y = 452;

WR.makeSnow = function (rng, n) {
  const flakes = [];
  for (let i = 0; i < n; i++) {
    flakes.push({ x: rng() * WR.W, y: rng() * WR.H, r: 1 + rng() * 2.6, s: 14 + rng() * 30, ph: rng() * 6.28 });
  }
  return flakes;
};

WR.drawSkyAndMountains = function (ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, WR.WATER_Y);
  sky.addColorStop(0, "#16323e"); sky.addColorStop(0.55, "#2c5560"); sky.addColorStop(1, "#7d9a94");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WR.W, WR.WATER_Y);
  // pale winter sun / moon disc
  const sun = ctx.createRadialGradient(1010, 118, 6, 1010, 118, 130);
  sun.addColorStop(0, "rgba(246,232,196,.95)"); sun.addColorStop(0.24, "rgba(240,220,170,.55)"); sun.addColorStop(1, "rgba(240,220,170,0)");
  ctx.fillStyle = sun;
  ctx.fillRect(850, 0, 330, 280);
  ctx.fillStyle = "#f4e8c8";
  ctx.beginPath(); ctx.arc(1010, 118, 34, 0, Math.PI * 2); ctx.fill();
  // layered ink ridges with snow caps
  const ridges = [
    { base: 452, amp: 210, color: "#33565e", snow: "rgba(238,244,240,.5)", seed: 3 },
    { base: 452, amp: 150, color: "#24444c", snow: "rgba(238,244,240,.65)", seed: 7 },
    { base: 452, amp: 92,  color: "#17333b", snow: "rgba(240,246,242,.8)", seed: 12 }
  ];
  for (const r of ridges) {
    ctx.fillStyle = r.color;
    ctx.beginPath();
    ctx.moveTo(0, r.base);
    const peaks = [];
    for (let x = 0; x <= WR.W; x += 80) {
      const y = r.base - r.amp * (0.35 + 0.65 * Math.abs(Math.sin(x * 0.004 + r.seed) * Math.cos(x * 0.0016 + r.seed * 2)));
      peaks.push([x, y]); ctx.lineTo(x, y);
    }
    ctx.lineTo(WR.W, r.base); ctx.closePath(); ctx.fill();
    ctx.fillStyle = r.snow;
    for (const [x, y] of peaks) {
      if (y < r.base - r.amp * 0.72) {
        ctx.beginPath();
        ctx.moveTo(x - 26, y + 22); ctx.lineTo(x, y); ctx.lineTo(x + 26, y + 22);
        ctx.lineTo(x + 8, y + 14); ctx.lineTo(x, y + 20); ctx.lineTo(x - 10, y + 13);
        ctx.closePath(); ctx.fill();
      }
    }
  }
  // mist bands
  for (let i = 0; i < 3; i++) {
    const y = 300 + i * 52 + Math.sin(t * 0.14 + i * 2) * 5;
    const mist = ctx.createLinearGradient(0, y - 26, 0, y + 26);
    mist.addColorStop(0, "rgba(226,238,234,0)"); mist.addColorStop(0.5, "rgba(226,238,234,.20)"); mist.addColorStop(1, "rgba(226,238,234,0)");
    ctx.fillStyle = mist;
    ctx.fillRect(0, y - 26, WR.W, 52);
  }
};

WR.drawWater = function (ctx, t, ripples) {
  const w = ctx.createLinearGradient(0, WR.WATER_Y, 0, WR.H);
  w.addColorStop(0, "#2e5a5e"); w.addColorStop(0.25, "#1d434c"); w.addColorStop(1, "#0d2831");
  ctx.fillStyle = w;
  ctx.fillRect(0, WR.WATER_Y, WR.W, WR.H - WR.WATER_Y);
  // sun glitter path
  for (let i = 0; i < 46; i++) {
    const yy = WR.WATER_Y + 8 + i * 7.4;
    const spread = 26 + i * 3.4;
    const xx = 1010 + Math.sin(i * 12.9898) * spread + Math.sin(t * 1.6 + i) * 7;
    ctx.fillStyle = "rgba(244,222,168," + (0.34 - i * 0.006) + ")";
    ctx.fillRect(xx - (14 + i * 0.8) / 2, yy, 14 + i * 0.8, 2.2);
  }
  // drifting current lines
  ctx.strokeStyle = "rgba(190,220,214,.16)";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 26; i++) {
    const yy = WR.WATER_Y + 14 + (i * 53) % 320;
    const xx = ((i * 211 + t * (9 + i % 5 * 3)) % (WR.W + 160)) - 80;
    ctx.beginPath();
    ctx.moveTo(xx, yy);
    ctx.quadraticCurveTo(xx + 34, yy - 3, xx + 72, yy);
    ctx.stroke();
  }
  // lantern reflection streak (drawn under the raft lantern x)
  for (let i = 0; i < 22; i++) {
    const yy = WR.WATER_Y + 66 + i * 9;
    const xx = 318 + Math.sin(t * 2.2 + i * 1.7) * (5 + i * 0.7);
    ctx.fillStyle = "rgba(255,196,92," + (0.4 - i * 0.016) + ")";
    const len = 20 + i * 2.6;
    ctx.fillRect(xx - len / 2, yy, len, 3);
  }
  // expanding ripples
  for (const rp of ripples) {
    ctx.strokeStyle = "rgba(220,240,236," + Math.max(0, 0.55 - rp.age * 0.5) + ")";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(rp.x, rp.y, 8 + rp.age * 46, (8 + rp.age * 46) * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // near-shore ice edge
  ctx.fillStyle = "rgba(232,242,240,.9)";
  ctx.beginPath();
  ctx.moveTo(0, WR.H);
  for (let x = 0; x <= WR.W; x += 64) ctx.lineTo(x, WR.H - 16 - 10 * Math.abs(Math.sin(x * 0.01 + 2)));
  ctx.lineTo(WR.W, WR.H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(160,196,198,.5)";
  for (let x = 30; x < WR.W; x += 90) ctx.fillRect(x, WR.H - 12 - (x % 7), 34, 2.4);
};

// Bamboo raft, seated fisher with straw hat, hanging lantern. Rod tip returned.
WR.drawRaftAndFisher = function (ctx, t, rodBend) {
  const bob = Math.sin(t * 1.15) * 3;
  const baseY = WR.WATER_Y + 58 + bob;
  // raft shadow + logs
  ctx.fillStyle = "rgba(6,24,30,.4)";
  ctx.beginPath(); ctx.ellipse(300, baseY + 30, 215, 20, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 6; i++) {
    const y = baseY + i * 7;
    const g = ctx.createLinearGradient(0, y, 0, y + 8);
    g.addColorStop(0, "#8a7a52"); g.addColorStop(1, "#5e5136");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(96 + (i % 2) * 8, y, 408 - (i % 2) * 16, 8, 4);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(40,32,18,.55)"; ctx.lineWidth = 2;
  for (const x of [150, 300, 452]) { ctx.beginPath(); ctx.moveTo(x, baseY - 2); ctx.lineTo(x, baseY + 44); ctx.stroke(); }
  // snow dusting on raft
  ctx.fillStyle = "rgba(240,246,242,.85)";
  ctx.beginPath(); ctx.ellipse(180, baseY + 1, 60, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(430, baseY + 2, 46, 4, 0, 0, Math.PI * 2); ctx.fill();
  // fish basket
  ctx.fillStyle = "#6e5a38";
  ctx.beginPath(); ctx.roundRect(408, baseY - 34, 62, 36, 6); ctx.fill();
  ctx.strokeStyle = "rgba(46,36,18,.7)"; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(410, baseY - 26 + i * 8); ctx.lineTo(468, baseY - 26 + i * 8); ctx.stroke(); }
  ctx.fillStyle = "#4c3d24"; ctx.fillRect(404, baseY - 40, 70, 8);
  // lantern pole + warm lantern
  const sway = Math.sin(t * 1.4) * 4;
  ctx.strokeStyle = "#3a2f1e"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(150, baseY); ctx.lineTo(150, baseY - 168); ctx.quadraticCurveTo(150, baseY - 188, 196, baseY - 186); ctx.stroke();
  const lx = 196 + sway, ly = baseY - 158;
  ctx.strokeStyle = "#3a2f1e"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(196, baseY - 186); ctx.lineTo(lx, ly - 20); ctx.stroke();
  const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 118);
  glow.addColorStop(0, "rgba(255,204,110,.75)"); glow.addColorStop(0.35, "rgba(255,178,84,.28)"); glow.addColorStop(1, "rgba(255,178,84,0)");
  ctx.fillStyle = glow; ctx.fillRect(lx - 120, ly - 120, 240, 240);
  ctx.fillStyle = "#f7c46a";
  ctx.beginPath(); ctx.ellipse(lx, ly, 21, 27, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(146,92,32,.8)"; ctx.lineWidth = 1.6;
  for (const dx of [-13, -6, 0, 6, 13]) {
    ctx.beginPath(); ctx.ellipse(lx, ly, Math.max(2, 21 - Math.abs(dx) * 1.15), 27, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = "#7a4d1e";
  ctx.fillRect(lx - 10, ly - 32, 20, 6); ctx.fillRect(lx - 10, ly + 26, 20, 6);
  ctx.strokeStyle = "#c94f2e"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(lx, ly + 32); ctx.lineTo(lx + sway * 0.6, ly + 52); ctx.stroke();
  // fisher: robe, hat, arms to rod
  const fx = 292, fy = baseY - 6;
  ctx.fillStyle = "#274b54";
  ctx.beginPath();
  ctx.moveTo(fx - 40, fy); ctx.quadraticCurveTo(fx - 34, fy - 74, fx - 6, fy - 92);
  ctx.quadraticCurveTo(fx + 26, fy - 96, fx + 34, fy - 66);
  ctx.quadraticCurveTo(fx + 44, fy - 30, fx + 46, fy);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#1d3a42";
  ctx.beginPath(); ctx.moveTo(fx - 40, fy); ctx.lineTo(fx + 46, fy); ctx.lineTo(fx + 40, fy - 16); ctx.lineTo(fx - 32, fy - 16); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(fx - 26, fy - 40); ctx.lineTo(fx + 38, fy - 40); ctx.stroke();
  // head + straw hat with snow
  ctx.fillStyle = "#e8c39a";
  ctx.beginPath(); ctx.arc(fx + 8, fy - 106, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#cbb37e";
  ctx.beginPath(); ctx.ellipse(fx + 8, fy - 116, 44, 11, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(fx + 8, fy - 122, 22, 12, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(244,248,246,.9)";
  ctx.beginPath(); ctx.ellipse(fx + 4, fy - 128, 17, 6, -0.1, 0, Math.PI * 2); ctx.fill();
  // arms holding rod
  const handX = fx + 58, handY = fy - 62;
  ctx.strokeStyle = "#274b54"; ctx.lineWidth = 15; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(fx + 24, fy - 78); ctx.lineTo(handX, handY); ctx.stroke();
  ctx.strokeStyle = "#e8c39a"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(handX - 4, handY + 2); ctx.lineTo(handX + 8, handY - 3); ctx.stroke();
  // rod: long tapered curve, tip bends with load
  const tipX = 640 - rodBend * 46, tipY = fy - 238 + rodBend * 58;
  ctx.strokeStyle = "#4c3a22"; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(handX - 26, handY + 14);
  ctx.quadraticCurveTo(handX + 190, handY - 128 - rodBend * 10, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = "#6e5636"; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(handX + 120, handY - 82);
  ctx.quadraticCurveTo(handX + 240, handY - 150, tipX, tipY);
  ctx.stroke();
  return { tipX: tipX, tipY: tipY, raftY: baseY, lanternX: lx };
};

WR.drawSnow = function (ctx, flakes, t, dt) {
  ctx.fillStyle = "rgba(246,250,248,.9)";
  for (const f of flakes) {
    f.y += f.s * dt; f.x += Math.sin(t * 0.9 + f.ph) * 12 * dt;
    if (f.y > WR.H + 4) { f.y = -4; f.x = Math.random() * WR.W; }
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
  }
};
