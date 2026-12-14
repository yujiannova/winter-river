// Winter River — catch journal, day tally and the lamp-oil shop.
window.WR = window.WR || {};

WR.SHOP = [
  { id: "rod",  name: "Bamboo Rod 竹竿",     desc: "rarer fish, gentler tension", price: 90,  max: 2 },
  { id: "oil",  name: "Lamp Oil 灯油",       desc: "+45s of lantern light",       price: 35,  max: 9 },
  { id: "bait", name: "Snow Bait 雪饵",      desc: "bites come faster",           price: 45,  max: 3 }
];

WR.dayWorth = function (log) {
  let coins = 0, kg = 0;
  for (const c of log) { coins += c.coins; kg += c.kg; }
  return { count: log.length, coins: coins, kg: Math.round(kg * 10) / 10 };
};

// Parchment journal panel: every catch counted, weighed and priced,
// with the shop shelf underneath. Returns clickable shop rows.
WR.drawJournal = function (ctx, st, t) {
  const px = 690, py = 96, pw = 520, ph = 612;
  ctx.fillStyle = "rgba(8,26,34,.45)";
  ctx.fillRect(0, 0, WR.W, WR.H);
  const paper = ctx.createLinearGradient(px, py, px, py + ph);
  paper.addColorStop(0, "#f3e9d2"); paper.addColorStop(1, "#e7d7b4");
  ctx.fillStyle = paper;
  ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 16); ctx.fill();
  ctx.strokeStyle = "#a98c58"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(px + 8, py + 8, pw - 16, ph - 16, 12); ctx.stroke();
  ctx.fillStyle = "#4a3a20";
  ctx.textAlign = "left";
  ctx.font = "bold 30px Georgia, serif";
  ctx.fillText("Catch Journal 渔获志", px + 30, py + 52);
  const worth = WR.dayWorth(st.log);
  ctx.font = "16px Georgia, serif";
  ctx.fillStyle = "#6e5a38";
  ctx.fillText(worth.count + " fish · " + worth.kg + " kg · worth " + worth.coins + " coins · purse " + st.coins, px + 30, py + 82);
  // catch rows (latest first, up to 7)
  const rows = st.log.slice(-7).reverse();
  let y = py + 118;
  if (!rows.length) {
    ctx.fillStyle = "#8a7550"; ctx.font = "italic 17px Georgia, serif";
    ctx.fillText("No fish yet — the river is keeping its secrets.", px + 30, y + 10);
    y += 44;
  }
  for (const c of rows) {
    WR.drawFish(ctx, c.species, px + 66, y + 14, 86, false, t);
    ctx.fillStyle = "#4a3a20";
    ctx.font = "bold 18px Georgia, serif";
    ctx.fillText(c.species.name + " " + c.species.cn, px + 126, y + 10);
    ctx.font = "14px Georgia, serif";
    ctx.fillStyle = WR.RARITY_COLOR[c.species.rarity] === "#b9cdd0" ? "#7a8a86" : "#9c6c1e";
    ctx.fillText(c.species.rarity.toUpperCase(), px + 126, y + 32);
    ctx.fillStyle = "#4a3a20";
    ctx.textAlign = "right";
    ctx.font = "bold 17px Georgia, serif";
    ctx.fillText(c.kg.toFixed(2) + " kg", px + pw - 118, y + 16);
    ctx.fillStyle = "#9c6c1e";
    ctx.fillText("+" + c.coins + " coins", px + pw - 30, y + 16);
    ctx.textAlign = "left";
    ctx.strokeStyle = "rgba(169,140,88,.4)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(px + 28, y + 44); ctx.lineTo(px + pw - 28, y + 44); ctx.stroke();
    y += 52;
  }
  // shop shelf
  const sy = py + ph - 196;
  ctx.fillStyle = "#4a3a20";
  ctx.font = "bold 22px Georgia, serif";
  ctx.fillText("Lamp Shop 灯铺", px + 30, sy);
  const hits = [];
  WR.SHOP.forEach(function (item, i) {
    const ry = sy + 16 + i * 52;
    const owned = st.gear[item.id];
    const afford = st.coins >= item.price && owned < item.max;
    ctx.fillStyle = afford ? "rgba(255,252,240,.85)" : "rgba(230,218,192,.6)";
    ctx.beginPath(); ctx.roundRect(px + 26, ry, pw - 52, 44, 10); ctx.fill();
    ctx.strokeStyle = afford ? "#a98c58" : "rgba(169,140,88,.45)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(px + 26, ry, pw - 52, 44, 10); ctx.stroke();
    ctx.fillStyle = "#4a3a20";
    ctx.font = "bold 16px Georgia, serif";
    ctx.fillText(item.name + (owned ? "  Lv." + owned : ""), px + 42, ry + 20);
    ctx.font = "13px Georgia, serif"; ctx.fillStyle = "#6e5a38";
    ctx.fillText(item.desc, px + 42, ry + 38);
    ctx.textAlign = "right";
    ctx.font = "bold 16px Georgia, serif";
    ctx.fillStyle = afford ? "#9c6c1e" : "#a08c66";
    ctx.fillText(owned >= item.max ? "MAX" : item.price + " coins  [" + (i + 1) + "]", px + pw - 42, ry + 28);
    ctx.textAlign = "left";
    hits.push({ x: px + 26, y: ry, w: pw - 52, h: 44, id: item.id });
  });
  ctx.fillStyle = "#6e5a38";
  ctx.font = "14px Georgia, serif";
  ctx.fillText("Click or press 1-3 to buy · L / Esc to close · fish sell themselves at dusk", px + 30, py + ph - 18);
  return hits;
};
