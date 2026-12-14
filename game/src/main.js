// Winter River 寒江钓雪 — main loop, state machine, HUD and input.
// Cast with SPACE / click-hold, hook on the bite, reel inside the tension band.
window.WR = window.WR || {};

(function () {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const params = new URLSearchParams(location.search);
  const shot = params.get("shot");
  let seed = parseInt(params.get("seed") || "20261214", 10);
  function rng() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }

  const st = {
    phase: "title",           // title | aim | flying | waiting | bite | reeling | caught | dayover
    t: 0, phaseT: 0,
    power: 0, powerDir: 1, holding: false,
    bob: { x: 900, y: WR.WATER_Y + 190 }, flyFrom: null, flyT: 0,
    depth01: 0.7, biteIn: 0, biteWindow: 0,
    catch: null, tension: 0.4, progress: 0, surge: 0, surgeT: 1, surgeWarn: 0,
    fishPos: { x: 900, y: WR.WATER_Y + 190 },
    log: [], coins: 40, casts: 0, timeLeft: 240,
    gear: { rod: 0, oil: 0, bait: 0 },
    journal: false, shopHits: [], message: "", messageT: 0,
    ripples: [], splashes: [], snow: WR.makeSnow(rng, 130)
  };

  function say(msg) { st.message = msg; st.messageT = 3.2; }
  function ripple(x, y) { st.ripples.push({ x: x, y: y, age: 0 }); }
  function splashBurst(x, y, n) {
    for (let i = 0; i < n; i++) {
      st.splashes.push({ x: x, y: y, vx: (rng() - 0.5) * 260, vy: -120 - rng() * 220, age: 0 });
    }
  }

  function startAim() { st.phase = "aim"; st.phaseT = 0; st.power = 0; st.powerDir = 1; }
  function releaseCast() {
    const target = WR.castTarget(st.power);
    st.depth01 = target.depth01;
    st.flyFrom = { x: 640, y: 300 };
    st.bob = { x: target.x, y: target.y };
    st.flyT = 0; st.phase = "flying"; st.phaseT = 0; st.casts++;
    WR.pluck(392, 0.4, 0.07);
  }
  function landBobber() {
    st.phase = "waiting"; st.phaseT = 0;
    st.biteIn = (2.2 + rng() * 4.5) * (1 - st.gear.bait * 0.16);
    ripple(st.bob.x, st.bob.y); WR.splash(false);
  }
  function hookFish() {
    const rolled = WR.rollCatch(rng, st.depth01, st.gear.rod);
    st.catch = { fish: rolled };
    st.phase = "reeling"; st.phaseT = 0;
    st.tension = 0.42; st.progress = 0; st.surge = 0; st.surgeT = 0.9; st.surgeWarn = 0;
    st.fishPos = { x: st.bob.x, y: st.bob.y + 16 };
    splashBurst(st.bob.x, st.bob.y, 22); WR.splash(true);
    say("Hooked! Hold SPACE / mouse to reel — keep tension in the green band");
  }
  function landFish() {
    const c = st.catch.fish;
    st.log.push({ species: c.species, kg: c.kg, coins: c.coins });
    st.coins += c.coins;
    st.phase = "caught"; st.phaseT = 0;
    splashBurst(430, WR.WATER_Y + 40, 30); WR.splash(true);
    WR.catchChime(c.species.rarity);
  }
  function loseFish(why) {
    st.phase = "aim"; st.phaseT = 0; st.power = 0; st.powerDir = 1;
    say(why === "snap" ? "The line snapped! Ease off when the fish surges." : "It slipped away…");
    WR.pluck(196, 0.8, 0.1);
  }
  function buy(id) {
    const item = WR.SHOP.find(function (s) { return s.id === id; });
    if (!item || st.coins < item.price || st.gear[id] >= item.max) { WR.pluck(220, 0.3, 0.06); return; }
    st.coins -= item.price; st.gear[id]++;
    if (id === "oil") st.timeLeft += 45;
    say("Bought " + item.name);
    WR.pluck(659.25, 0.5, 0.09);
  }

  function press() {
    WR.audioInit();
    if (st.journal) return;
    if (st.phase === "title") { startAim(); return; }
    if (st.phase === "aim") st.holding = true;
    else if (st.phase === "bite") hookFish();
    else if (st.phase === "caught") startAim();
    else if (st.phase === "dayover") location.reload();
  }
  function release() {
    if (st.phase === "aim" && st.holding) { st.holding = false; releaseCast(); }
  }
  let reelHeld = false;
  addEventListener("keydown", function (e) {
    if (e.code === "Space") { e.preventDefault(); if (!e.repeat) press(); reelHeld = true; }
    if (e.code === "KeyL") st.journal = !st.journal;
    if (e.code === "Escape") st.journal = false;
    if (e.code === "KeyM") WR.audio.muted = !WR.audio.muted;
    if (st.journal && ["Digit1", "Digit2", "Digit3"].includes(e.code)) buy(WR.SHOP[+e.code.slice(-1) - 1].id);
  });
  addEventListener("keyup", function (e) {
    if (e.code === "Space") { reelHeld = false; release(); }
  });
  canvas.addEventListener("mousedown", function (e) {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * WR.W / r.width, y = (e.clientY - r.top) * WR.H / r.height;
    if (st.journal) {
      for (const h of st.shopHits) if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) buy(h.id);
      return;
    }
    press(); reelHeld = true;
  });
  addEventListener("mouseup", function () { reelHeld = false; release(); });

  function update(dt) {
    st.t += dt; st.phaseT += dt;
    if (st.messageT > 0) st.messageT -= dt;
    for (const rp of st.ripples) rp.age += dt;
    st.ripples = st.ripples.filter(function (rp) { return rp.age < 1.4; });
    for (const s of st.splashes) { s.age += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 900 * dt; }
    st.splashes = st.splashes.filter(function (s) { return s.age < 0.8; });
    if (shot) return; // staged screenshots hold a frozen, real game state
    if (st.phase !== "title" && st.phase !== "dayover" && !st.journal) {
      st.timeLeft -= dt;
      if (st.timeLeft <= 0) { st.timeLeft = 0; st.phase = "dayover"; st.journal = true; }
    }
    if (st.phase === "aim" && st.holding) {
      st.power += st.powerDir * dt * 0.85;
      if (st.power >= 1) { st.power = 1; st.powerDir = -1; }
      if (st.power <= 0) { st.power = 0; st.powerDir = 1; }
    } else if (st.phase === "flying") {
      st.flyT += dt * 1.5;
      if (st.flyT >= 1) landBobber();
    } else if (st.phase === "waiting") {
      if (rng() < dt * 0.5) ripple(st.bob.x + (rng() - 0.5) * 60, st.bob.y + (rng() - 0.5) * 14);
      st.biteIn -= dt;
      if (st.biteIn <= 0) {
        st.phase = "bite"; st.phaseT = 0;
        st.biteWindow = 0.85 + st.gear.rod * 0.12;
        ripple(st.bob.x, st.bob.y); splashBurst(st.bob.x, st.bob.y, 10); WR.splash(false);
      }
    } else if (st.phase === "bite") {
      if (st.phaseT > st.biteWindow) { st.phase = "waiting"; st.biteIn = 1.6 + rng() * 3; say("Too slow — it took the bait and left."); }
    } else if (st.phase === "reeling") {
      const result = WR.updateReel(st, dt, reelHeld, rng);
      const tx = 470 + (1 - st.progress) * (st.bob.x - 470);
      st.fishPos.x += (tx - st.fishPos.x) * Math.min(1, dt * 3);
      st.fishPos.y = st.bob.y + 18 + Math.sin(st.t * 7) * 10 - st.progress * 26;
      if (rng() < dt * 6) { ripple(st.fishPos.x, st.fishPos.y - 14); }
      if (result === "landed") landFish();
      else if (result === "snap") loseFish("snap");
    }
  }

  function pill(x, label, value) {
    ctx.fillStyle = "rgba(10,30,38,.74)";
    ctx.beginPath(); ctx.roundRect(x, 22, 168, 54, 14); ctx.fill();
    ctx.strokeStyle = "rgba(240,220,170,.35)"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(x, 22, 168, 54, 14); ctx.stroke();
    ctx.textAlign = "left";
    ctx.fillStyle = "#a8c4bc"; ctx.font = "bold 12px Georgia, serif";
    ctx.fillText(label, x + 16, 44);
    ctx.fillStyle = "#f4ecd8"; ctx.font = "bold 24px Georgia, serif";
    ctx.fillText(value, x + 16, 69);
  }

  function drawHUD() {
    const mm = Math.floor(st.timeLeft / 60), ss = Math.floor(st.timeLeft % 60);
    pill(24, "LANTERN LIGHT 灯时", mm + ":" + String(ss).padStart(2, "0"));
    pill(206, "CASTS 抛竿", String(st.casts));
    pill(388, "CAUGHT 渔获", String(st.log.length));
    pill(570, "COINS 铜钱", String(st.coins));
    ctx.fillStyle = "rgba(10,30,38,.74)";
    ctx.beginPath(); ctx.roundRect(1010, 22, 246, 54, 14); ctx.fill();
    ctx.fillStyle = "#f4ecd8"; ctx.font = "bold 17px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("寒江钓雪 Winter River", 1133, 48);
    ctx.fillStyle = "#a8c4bc"; ctx.font = "12px Georgia, serif";
    ctx.fillText("L journal · M mute", 1133, 67);
    if (st.messageT > 0 && st.message) {
      ctx.font = "bold 19px Georgia, serif";
      const w = ctx.measureText(st.message).width + 44;
      ctx.fillStyle = "rgba(10,30,38,.8)";
      ctx.beginPath(); ctx.roundRect((WR.W - w) / 2, 92, w, 42, 12); ctx.fill();
      ctx.fillStyle = "#f7e3ac"; ctx.textAlign = "center";
      ctx.fillText(st.message, WR.W / 2, 120);
    }
  }

  function drawTitleCard() {
    ctx.fillStyle = "rgba(8,26,34,.55)";
    ctx.beginPath(); ctx.roundRect(330, 150, 620, 330, 22); ctx.fill();
    ctx.strokeStyle = "rgba(240,220,170,.5)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(330, 150, 620, 330, 22); ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = "#f7e3ac"; ctx.font = "bold 64px Georgia, serif";
    ctx.fillText("寒江钓雪", 640, 248);
    ctx.fillStyle = "#eef4ef"; ctx.font = "bold 34px Georgia, serif";
    ctx.fillText("W I N T E R   R I V E R", 640, 300);
    ctx.fillStyle = "#cfe0da"; ctx.font = "18px Georgia, serif";
    ctx.fillText("One lantern, one raft, a river full of winter fish.", 640, 342);
    ctx.fillText("Hold SPACE to cast far · strike on the bite · reel in the green band", 640, 374);
    ctx.fillText("Sell the day's catch, buy lamp oil, chase the Golden Arowana.", 640, 402);
    ctx.fillStyle = "#ffd968"; ctx.font = "bold 21px Georgia, serif";
    ctx.fillText("Press SPACE or click to fish", 640, 448);
  }

  function drawCaughtCard() {
    const c = st.catch.fish;
    ctx.fillStyle = "rgba(8,26,34,.62)";
    ctx.beginPath(); ctx.roundRect(390, 128, 500, 300, 22); ctx.fill();
    ctx.strokeStyle = WR.RARITY_COLOR[c.species.rarity]; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(390, 128, 500, 300, 22); ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = WR.RARITY_COLOR[c.species.rarity];
    ctx.font = "bold 16px Georgia, serif";
    ctx.fillText(c.species.rarity.toUpperCase() + " CATCH", 640, 168);
    WR.drawFish(ctx, c.species, 640, 248, 300, false, st.t);
    ctx.fillStyle = "#f4ecd8"; ctx.font = "bold 32px Georgia, serif";
    ctx.fillText(c.species.name + " " + c.species.cn, 640, 348);
    ctx.fillStyle = "#cfe0da"; ctx.font = "19px Georgia, serif";
    ctx.fillText(c.kg.toFixed(2) + " kg   ·   +" + c.coins + " coins   ·   catch #" + st.log.length, 640, 382);
    ctx.fillStyle = "#ffd968"; ctx.font = "bold 16px Georgia, serif";
    ctx.fillText("SPACE to cast again · L for journal & shop", 640, 412);
  }

  function draw() {
    WR.drawSkyAndMountains(ctx, st.t);
    WR.drawWater(ctx, st.t, st.ripples);
    const bend = st.phase === "reeling" ? 0.35 + st.tension * 0.65 : st.phase === "bite" ? 0.45 : 0.08;
    const tip = WR.drawRaftAndFisher(ctx, st.t, bend);
    if (st.phase === "flying") {
      const k = st.flyT;
      const x = st.flyFrom.x + (st.bob.x - st.flyFrom.x) * k;
      const y = st.flyFrom.y + (st.bob.y - st.flyFrom.y) * k - Math.sin(k * Math.PI) * 150;
      WR.drawLineAndBobber(ctx, tip, { x: x, y: y }, st.t, false);
    } else if (["waiting", "bite"].includes(st.phase)) {
      const dip = st.phase === "bite" ? 12 + Math.sin(st.t * 26) * 4 : 0;
      WR.drawLineAndBobber(ctx, tip, { x: st.bob.x, y: st.bob.y + dip }, st.t, st.phase === "bite");
      if (st.phase === "bite") {
        ctx.fillStyle = "#ffd968"; ctx.font = "bold 44px Georgia, serif"; ctx.textAlign = "center";
        ctx.fillText("!", st.bob.x, st.bob.y - 44);
        ctx.font = "bold 19px Georgia, serif"; ctx.fillStyle = "#fff3d0";
        ctx.fillText("STRIKE!", st.bob.x, st.bob.y - 74);
      }
    } else if (st.phase === "reeling") {
      const fp = st.fishPos;
      // fish thrashing at the surface, line taut to its mouth
      ctx.fillStyle = "rgba(220,240,236,.35)";
      ctx.beginPath(); ctx.ellipse(fp.x, fp.y - 8, 74, 15, 0, 0, Math.PI * 2); ctx.fill();
      WR.drawFish(ctx, st.catch.fish.species, fp.x, fp.y, 150 + st.catch.fish.kg * 16, true, st.t * 1.6);
      WR.drawLineAndBobber(ctx, tip, { x: fp.x - 62, y: fp.y - 8 }, st.t, true);
      WR.drawTensionGauge(ctx, 1176, 300, 300, st.tension, st.surgeWarn);
      // progress rope
      ctx.fillStyle = "rgba(10,30,38,.74)";
      ctx.beginPath(); ctx.roundRect(440, 736, 400, 40, 12); ctx.fill();
      ctx.fillStyle = "#a8c4bc"; ctx.font = "bold 13px Georgia, serif"; ctx.textAlign = "left";
      ctx.fillText("REELING IN", 458, 761);
      ctx.fillStyle = "rgba(255,255,255,.16)";
      ctx.beginPath(); ctx.roundRect(552, 748, 268, 16, 8); ctx.fill();
      ctx.fillStyle = "#69b98a";
      ctx.beginPath(); ctx.roundRect(552, 748, Math.max(8, 268 * st.progress), 16, 8); ctx.fill();
    } else if (st.phase === "aim") {
      WR.drawLineAndBobber(ctx, tip, { x: tip.tipX + 6, y: tip.tipY + 44 }, st.t, false);
      if (st.holding || shot === "cast") WR.drawPowerMeter(ctx, 440, 668, 400, st.power);
      else {
        ctx.fillStyle = "rgba(10,30,38,.74)";
        ctx.beginPath(); ctx.roundRect(430, 700, 420, 44, 12); ctx.fill();
        ctx.fillStyle = "#f4ecd8"; ctx.font = "bold 18px Georgia, serif"; ctx.textAlign = "center";
        ctx.fillText("Hold SPACE / mouse, release to cast", 640, 729);
      }
    }
    // splash droplets
    ctx.fillStyle = "rgba(226,244,240,.9)";
    for (const s of st.splashes) { ctx.beginPath(); ctx.arc(s.x, s.y, 2.6, 0, Math.PI * 2); ctx.fill(); }
    WR.drawSnow(ctx, st.snow, st.t, shot ? 0 : 1 / 60);
    drawHUD();
    if (st.phase === "title") drawTitleCard();
    if (st.phase === "caught") drawCaughtCard();
    if (st.phase === "dayover" && !st.journal) {
      ctx.fillStyle = "#f4ecd8"; ctx.font = "bold 34px Georgia, serif"; ctx.textAlign = "center";
      ctx.fillText("The lantern gutters out — day over. SPACE to fish again", 640, 300);
    }
    if (st.journal) st.shopHits = WR.drawJournal(ctx, st, st.t);
  }

  // Screenshot staging: drive the real state machine into each scene.
  function stageShot() {
    st.coins = 168; st.casts = 9; st.timeLeft = 187;
    const demo = [
      { species: WR.SPECIES[0], kg: 0.62, coins: 5 },
      { species: WR.SPECIES[1], kg: 1.18, coins: 10 },
      { species: WR.SPECIES[2], kg: 2.94, coins: 24 },
      { species: WR.SPECIES[3], kg: 1.86, coins: 33 },
      { species: WR.SPECIES[4], kg: 3.41, coins: 78 }
    ];
    if (shot === "cover") {
      st.log = demo.slice(0, 4);
      st.catch = { fish: { species: WR.SPECIES[4], kg: 3.41, coins: 78 } };
      st.phase = "reeling"; st.tension = 0.63; st.progress = 0.46; st.surgeWarn = 0.3;
      st.bob = { x: 1010, y: WR.WATER_Y + 218 };
      st.fishPos = { x: 880, y: WR.WATER_Y + 196 };
      say("Ember Koi on the line — keep tension in the green band!");
      for (let i = 0; i < 3; i++) st.ripples.push({ x: 880, y: WR.WATER_Y + 182, age: i * 0.32 });
      splashBurst(880, WR.WATER_Y + 186, 16);
    } else if (shot === "cast") {
      st.log = demo.slice(0, 2);
      st.phase = "aim"; st.holding = true; st.power = 0.78;
    } else if (shot === "catch") {
      st.log = demo;
      st.catch = { fish: { species: WR.SPECIES[4], kg: 3.41, coins: 78 } };
      st.phase = "caught";
      splashBurst(430, WR.WATER_Y + 40, 18);
    } else if (shot === "log") {
      st.log = demo; st.gear.rod = 1; st.phase = "aim"; st.journal = true;
    }
    st.t = 4.2;
  }
  if (shot) stageShot();

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
