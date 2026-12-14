// Winter River — fish species, rarity table and fish painting.
window.WR = window.WR || {};

WR.SPECIES = [
  { id: "crucian",  name: "Silver Crucian", cn: "银鲫",   rarity: "common",   weight: [0.2, 0.9],  price: 6,   fight: 0.35, body: "#c8d6d2", belly: "#eef4ef", fin: "#8fa8a2", stripe: "#9db8b0" },
  { id: "perch",    name: "River Perch",    cn: "河鲈",   rarity: "common",   weight: [0.4, 1.6],  price: 11,  fight: 0.5,  body: "#7fae8e", belly: "#dcead2", fin: "#4d7a5c", stripe: "#3c5f47" },
  { id: "carp",     name: "Black Carp",     cn: "青鱼",   rarity: "uncommon", weight: [1.2, 4.5],  price: 26,  fight: 0.7,  body: "#4a6b74", belly: "#b9cdd0", fin: "#2e4a52", stripe: "#33555f" },
  { id: "mandarin", name: "Snow Mandarin",  cn: "雪鳜",   rarity: "uncommon", weight: [0.8, 2.8],  price: 38,  fight: 0.8,  body: "#c9a86a", belly: "#f0e2c4", fin: "#8a6f3e", stripe: "#6e5527" },
  { id: "koi",      name: "Ember Koi",      cn: "锦鲤",   rarity: "rare",     weight: [1.5, 5.0],  price: 85,  fight: 0.95, body: "#e8e2d4", belly: "#faf6ea", fin: "#d97b4a", stripe: "#c94f2e" },
  { id: "eel",      name: "Moon Eel",       cn: "月光鳗", rarity: "rare",     weight: [0.6, 2.2],  price: 110, fight: 1.1,  body: "#aebfe0", belly: "#e6ecfa", fin: "#7186b8", stripe: "#5a6fa0" },
  { id: "arowana",  name: "Golden Arowana", cn: "金龙鱼", rarity: "legend",   weight: [2.5, 7.5],  price: 260, fight: 1.35, body: "#e3b34e", belly: "#f7e3ac", fin: "#b9822e", stripe: "#9c6c1e" }
];

WR.RARITY_COLOR = { common: "#b9cdd0", uncommon: "#8fd0a8", rare: "#f0b26b", legend: "#ffd968" };

// Roll a catch: deeper casts and a better rod shift the table toward rarity.
WR.rollCatch = function (rng, depth01, rodTier) {
  const luck = depth01 * 0.55 + rodTier * 0.16;
  const weights = [34, 26, 17, 11, 6.5, 3.6, 1.4].map(function (w, i) {
    return w * Math.pow(1 + luck, i * 0.85);
  });
  let total = 0;
  for (const w of weights) total += w;
  let r = rng() * total, idx = 0;
  while (r > weights[idx]) { r -= weights[idx]; idx++; }
  const sp = WR.SPECIES[idx];
  const kg = sp.weight[0] + Math.pow(rng(), 1.6) * (sp.weight[1] - sp.weight[0]);
  const coins = Math.round(sp.price * (0.55 + kg / sp.weight[1]));
  return { species: sp, kg: Math.round(kg * 100) / 100, coins: coins };
};

// Paint one fish centred at (x, y), length len, facing left when flip is true.
WR.drawFish = function (ctx, sp, x, y, len, flip, t) {
  const h = len * 0.34, wag = Math.sin(t * 6) * len * 0.05;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  // tail fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.66, -h * 0.75 + wag, -len * 0.72, -h * 0.55 + wag);
  ctx.quadraticCurveTo(-len * 0.6, wag * 0.4, -len * 0.72, h * 0.55 + wag);
  ctx.quadraticCurveTo(-len * 0.66, h * 0.75 + wag, -len * 0.42, 0);
  ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, sp.body); g.addColorStop(0.62, sp.body); g.addColorStop(1, sp.belly);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.18, -h * 0.62, -len * 0.2, -h * 0.42);
  ctx.quadraticCurveTo(-len * 0.48, -h * 0.12, -len * 0.48, 0);
  ctx.quadraticCurveTo(-len * 0.48, h * 0.14, -len * 0.18, h * 0.44);
  ctx.quadraticCurveTo(len * 0.2, h * 0.6, len * 0.5, 0);
  ctx.fill();
  // stripes / patches
  ctx.save();
  ctx.clip();
  ctx.fillStyle = sp.stripe;
  ctx.globalAlpha = sp.id === "koi" ? 0.85 : 0.4;
  for (let i = 0; i < 4; i++) {
    const sx = len * (0.22 - i * 0.17);
    ctx.beginPath();
    ctx.ellipse(sx, -h * 0.08, len * 0.055, h * 0.52, 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  // scale arcs
  ctx.globalAlpha = 0.18;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.4;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 6; col++) {
      ctx.beginPath();
      ctx.arc(len * (0.3 - col * 0.11), -h * 0.22 + row * h * 0.24, len * 0.045, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  }
  ctx.restore();
  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.12, -h * 0.48);
  ctx.quadraticCurveTo(-len * 0.08, -h * 0.85, -len * 0.26, -h * 0.4);
  ctx.quadraticCurveTo(-len * 0.05, -h * 0.34, len * 0.12, -h * 0.48);
  ctx.fill();
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.ellipse(len * 0.16, h * 0.3, len * 0.11, h * 0.16, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // gill + eye + mouth
  ctx.strokeStyle = "rgba(20,40,44,.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, h * 0.34, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = "#12262b";
  ctx.beginPath(); ctx.arc(len * 0.37, -h * 0.13, Math.max(2.4, len * 0.028), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(len * 0.38, -h * 0.16, Math.max(1, len * 0.011), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(20,40,44,.6)";
  ctx.beginPath(); ctx.arc(len * 0.47, h * 0.05, len * 0.035, 0.4, 2.4); ctx.stroke();
  ctx.restore();
};
