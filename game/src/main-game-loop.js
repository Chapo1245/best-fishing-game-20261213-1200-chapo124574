// Lanternlight Angler — main loop, input (keyboard + mouse), day flow,
// and deterministic ?scene= staging used to photograph the real game.
'use strict';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const keysDown = new Set();
let mouseReeling = false;

function newDayState(rng) {
  return {
    mode: 'ready', overlay: null, paused: false, staged: false,
    time: 0, clockMin: 7 * 60, weather: 0, weatherT: 0, weatherFor: 55,
    spot: 0, rod: 0, ownedRods: [0], bait: 0,
    baitCounts: [14, 10, 6, 4, 3, 2], coins: 60,
    angle: 45, power: 0, powerDir: 1, castT: 0,
    bobberFrom: { x: 540, y: 240 }, bobberTo: { x: 760, y: WATER_Y + 4 },
    distance: 0, depthBand: 1, biteIn: 4, waitT: 0, biteT: 0, biteWindow: 1,
    fish: null, fishKg: 0, fishX: 760, fishY: WATER_Y + 40,
    fightDist: 0, fightMaxDist: 1, tension: 0, stamina: 100,
    fishMood: 'calm', moodT: 0, moodFor: 1.5, leapT: 0,
    log: [], totalKg: 0, biggestKg: 0, biggestName: '', daySoldValue: 0,
    quests: pickDailyQuests(rng), records: null, daySaved: false,
    ripples: [], splashes: [], buttons: [],
    message: 'Hold SPACE to charge your cast — release to throw!',
    caughtT: 0,
  };
}

let G = newDayState(Math.random);

function setMessage(text) { G.message = text; }

function finishFight(result) {
  if (result === 'landed') {
    const entry = recordCatch(G, G.fish, G.fishKg, spotByIndex(G.spot).name, formatClock(G.clockMin));
    G.mode = 'caught';
    G.caughtT = 0;
    G.fishY = WATER_Y - 66;
    G.fishX = 560;
    soundCatch(G.fish.tier);
    spawnSplash(G, G.fishX, WATER_Y + 4, 26);
    setMessage(entry.name + ' landed! +' + entry.value + ' coins of fish in the bucket.');
    for (const q of checkQuests(G)) {
      soundQuest();
      setMessage('Quest done: ' + q.name + '  +' + q.reward + ' coins!');
    }
  } else if (result === 'snapped') {
    G.mode = 'ready';
    soundSnap();
    setMessage('💥 The line snapped! Reel only while the fish is calm.');
  } else {
    G.mode = 'ready';
    soundSplash(false);
    setMessage('The fish shook free and swam off…');
  }
}

function updateGame(dt) {
  G.time += dt;
  updateWaterEffects(G, dt);
  if (G.paused || G.overlay || G.mode === 'dayend') return;

  G.clockMin += dt * MINUTES_PER_SECOND;
  G.weatherT += dt;
  if (G.weatherT >= G.weatherFor) {
    G.weatherT = 0;
    G.weatherFor = 45 + Math.random() * 35;
    G.weather = nextWeather(G.weather, Math.random);
    setMessage('Weather turns: ' + WEATHERS[G.weather].name + ' — ' + WEATHERS[G.weather].note);
  }
  if (G.clockMin >= DAY_END_MIN) {
    G.clockMin = DAY_END_MIN;
    G.mode = 'dayend';
    if (!G.daySaved) { G.records = saveRecords(G); G.daySaved = true; }
    setMessage('Dusk. The lanterns are lit — day over.');
    return;
  }

  if (G.mode === 'charging') updateChargingCast(G, dt);
  else if (G.mode === 'casting') updateCastFlight(G, dt);
  else if (G.mode === 'waiting') {
    updateWaitingForBite(G, dt, Math.random);
    if (G.mode === 'bite') setMessage('❗ A bite! Press SPACE to hook it — quick!');
  } else if (G.mode === 'bite') {
    G.biteT += dt;
    if (G.biteT >= G.biteWindow) {
      G.mode = 'ready';
      setMessage('Too slow — the fish spat the bait out.');
    }
  } else if (G.mode === 'fight') {
    const reeling = keysDown.has(' ') || keysDown.has('r') || mouseReeling;
    const result = updateTensionFight(G, dt, reeling, Math.random);
    if (result) finishFight(result);
  } else if (G.mode === 'caught') {
    G.caughtT += dt;
    G.fishY = WATER_Y - 66 + Math.sin(G.time * 5) * 5;
    if (G.caughtT >= 2.8) {
      G.mode = 'ready';
      setMessage('Hold SPACE to cast again — or B for the shop, L for the log.');
    }
  }
}

function tryStartCast() {
  if (G.mode !== 'ready' || G.overlay || G.paused) return;
  if (G.baitCounts[G.bait] <= 0) {
    const other = G.baitCounts.findIndex((n) => n > 0);
    if (other >= 0) {
      G.bait = other;
      setMessage('Out of that bait — switched to ' + baitByIndex(other).name + '.');
    } else if (G.coins >= 3) {
      G.overlay = 'shop';
      setMessage('No bait left! Buy a pack at the shop.');
      return;
    } else {
      G.coins += 20;
      setMessage('The pier keeper lends you 20 coins. Buy bait (B)!');
      G.overlay = 'shop';
      return;
    }
  }
  ensureAudio();
  startChargingCast(G);
}

function pressAction() {
  ensureAudio();
  if (G.mode === 'bite') { hookTheFish(G, Math.random); setMessage('Hooked! Reel while calm, release while it fights!'); }
  else if (G.mode === 'ready') tryStartCast();
}

function releaseAction() {
  if (G.mode === 'charging') {
    releaseCast(G, Math.random);
    setMessage('Cast ' + G.distance + ' m into ' + depthBandName(G.depthBand).toLowerCase() +
      ' water at ' + spotByIndex(G.spot).name + '… waiting for a bite.');
  }
}

function handleButton(action) {
  ensureAudio();
  if (action.startsWith('spot:')) {
    if (G.mode === 'ready') {
      G.spot = Number(action.slice(5));
      setMessage(spotByIndex(G.spot).name + ' — ' + spotByIndex(G.spot).note);
    }
  } else if (action.startsWith('bait:')) {
    G.bait = Number(action.slice(5));
    setMessage('Bait: ' + baitByIndex(G.bait).name + ' — ' + baitByIndex(G.bait).note);
  } else if (action === 'openlog') G.overlay = 'log';
  else if (action === 'openshop') G.overlay = 'shop';
  else if (action === 'closeoverlay') G.overlay = null;
  else if (action === 'sellall') {
    const got = shopSellAll(G);
    if (got > 0) { soundCoin(); setMessage('Sold the catch for ' + got + ' coins!'); }
    checkQuests(G);
  } else if (action.startsWith('rod:')) setMessage(shopBuyRod(G, Number(action.slice(4))));
  else if (action.startsWith('buybait:')) setMessage(shopBuyBait(G, Number(action.slice(8))));
  else if (action === 'restart') { G = newDayState(Math.random); }
}

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key === 'tab') e.preventDefault();
  if (e.repeat) return;
  keysDown.add(key);
  if (key === ' ') { e.preventDefault(); pressAction(); }
  else if (key === 'a' || key === 'arrowleft') { if (G.mode === 'ready') handleButton('spot:' + ((G.spot + SPOTS.length - 1) % SPOTS.length)); }
  else if (key === 'd' || key === 'arrowright') { if (G.mode === 'ready') handleButton('spot:' + ((G.spot + 1) % SPOTS.length)); }
  else if (key === 'w' || key === 'arrowup') G.angle = Math.min(72, G.angle + 3);
  else if (key === 's' || key === 'arrowdown') G.angle = Math.max(22, G.angle - 3);
  else if (key >= '1' && key <= '6') handleButton('bait:' + (Number(key) - 1));
  else if (key === 'l' || key === 'tab') G.overlay = G.overlay === 'log' ? null : 'log';
  else if (key === 'b') G.overlay = G.overlay === 'shop' ? null : 'shop';
  else if (key === 'escape') G.overlay = null;
  else if (key === 'p') G.paused = !G.paused;
  else if (key === 'r' && G.mode !== 'fight') G = newDayState(Math.random);
});
window.addEventListener('keyup', (e) => {
  const key = e.key.toLowerCase();
  keysDown.delete(key);
  if (key === ' ') releaseAction();
});

function canvasPoint(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * VIEW_W / rect.width,
    y: (e.clientY - rect.top) * VIEW_H / rect.height,
  };
}
canvas.addEventListener('mousedown', (e) => {
  const p = canvasPoint(e);
  for (let i = G.buttons.length - 1; i >= 0; i--) {
    const b = G.buttons[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      handleButton(b.action);
      return;
    }
  }
  if (G.mode === 'fight') mouseReeling = true;
  else pressAction();
});
window.addEventListener('mouseup', () => {
  mouseReeling = false;
  releaseAction();
});

function drawLogAndShopTogether(ctx2, state) {
  // Both books open at once: the log of the day beside the tackle shop.
  ctx2.fillStyle = 'rgba(4,14,24,0.72)';
  ctx2.fillRect(0, 0, VIEW_W, VIEW_H);
  panelBox(ctx2, 252, 40, 380, 640);
  panelBox(ctx2, 648, 40, 380, 640);
  ctx2.textAlign = 'center';
  ctx2.fillStyle = '#ffd24a';
  ctx2.font = 'bold 26px Georgia, serif';
  ctx2.fillText('📖 CATCH LOG', 442, 82);
  ctx2.fillStyle = '#eaf4fc';
  ctx2.font = 'bold 16px Georgia, serif';
  ctx2.fillText(state.log.length + ' fish · ' + state.totalKg.toFixed(2) + ' kg · worth ' + dayWorthCoins(state) + 'c', 442, 110);
  state.log.slice(0, 12).forEach((c, i) => {
    const y = 146 + i * 40;
    ctx2.textAlign = 'left';
    ctx2.fillStyle = RARITY_COLORS[c.tier];
    ctx2.font = 'bold 16px Georgia, serif';
    ctx2.fillText(c.name, 276, y);
    ctx2.fillStyle = '#cfe4f2';
    ctx2.font = '14px Georgia, serif';
    ctx2.fillText(c.time + ' · ' + c.rarity + ' · ' + c.kg.toFixed(2) + ' kg · ' + c.value + 'c' + (c.sold ? ' · sold' : ''), 276, y + 19);
  });
  ctx2.textAlign = 'center';
  ctx2.fillStyle = '#ffd24a';
  ctx2.font = 'bold 26px Georgia, serif';
  ctx2.fillText('🏪 TACKLE SHOP', 838, 82);
  ctx2.fillStyle = '#eaf4fc';
  ctx2.font = 'bold 16px Georgia, serif';
  ctx2.fillText('🪙 ' + state.coins + ' coins · unsold ' + unsoldValue(state) + 'c', 838, 110);
  hudButton(ctx2, state, 688, 122, 300, 40, '💰 SELL ALL FISH +' + unsoldValue(state) + 'c', 'sellall', true);
  ctx2.textAlign = 'left';
  ctx2.fillStyle = '#ffd24a';
  ctx2.font = 'bold 17px Georgia, serif';
  ctx2.fillText('🎣 RODS', 676, 196);
  RODS.forEach((r, i) => {
    const y = 206 + i * 44;
    ctx2.fillStyle = i === state.rod ? '#7fe0a8' : '#eaf4fc';
    ctx2.font = 'bold 15px Georgia, serif';
    ctx2.fillText(r.name + (i === state.rod ? ' ✓' : ''), 676, y + 17);
    ctx2.fillStyle = '#cfe4f2';
    ctx2.font = '13px Georgia, serif';
    ctx2.fillText('cast ×' + r.cast + ' · reel ×' + r.reel + ' · line ×' + r.tension, 676, y + 34);
    hudButton(ctx2, state, 892, y, 108, 34,
      state.ownedRods.includes(i) ? 'Owned' : r.price + 'c', 'rod:' + i, i === state.rod);
  });
  ctx2.fillStyle = '#ffd24a';
  ctx2.font = 'bold 17px Georgia, serif';
  ctx2.fillText('🪱 BAIT PACKS ×10', 676, 452);
  BAITS.forEach((b, i) => {
    const y = 462 + i * 36;
    ctx2.fillStyle = '#eaf4fc';
    ctx2.font = 'bold 15px Georgia, serif';
    ctx2.fillText(b.name + ' ×' + state.baitCounts[i], 676, y + 16);
    hudButton(ctx2, state, 892, y, 108, 30, b.price + ' coins', 'buybait:' + i, false);
  });
}

function renderGame() {
  G.buttons = [];
  ctx.save();
  ctx.beginPath();
  ctx.rect(SCENE_X, 0, SCENE_R - SCENE_X, VIEW_H);
  ctx.clip();
  drawSkyAndSun(ctx, G);
  drawHillsAndShore(ctx, G);
  drawWaterAndSwimmingFish(ctx, G);
  drawPierAndAngler(ctx, G);
  drawFightingFish(ctx, G);
  ctx.restore();
  drawTitleAndBars(ctx, G);
  drawLeftPanel(ctx, G);
  drawRightPanel(ctx, G);
  drawBottomStrip(ctx, G);
  drawCaughtBanner(ctx, G);
  if (G.overlay === 'log') drawLogOverlay(ctx, G);
  else if (G.overlay === 'shop') drawShopOverlay(ctx, G);
  else if (G.overlay === 'logshop') drawLogAndShopTogether(ctx, G);
  if (G.mode === 'dayend') drawDayEndOverlay(ctx, G);
  if (G.paused) {
    ctx.fillStyle = 'rgba(4,14,24,0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#ffd24a';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('⏸ PAUSED — press P to fish on', 640, 360);
  }
}

// --- Deterministic staging for screenshots: ?scene=cover|cast|logshop|dayend
function seedStagedLog(state, rows) {
  for (const [idx, kg, spot, time, sold] of rows) {
    const entry = recordCatch(state, speciesByIndex(idx), kg, spot, time);
    entry.sold = sold;
    if (sold) state.daySoldValue += entry.value;
  }
  state.log.reverse();
}

function stageScene(name) {
  const rng = () => 0.42;
  G = newDayState(rng);
  G.staged = true;
  G.time = 12.35;
  G.quests = [QUEST_DEFS[0], QUEST_DEFS[1], QUEST_DEFS[2]].map((def) => ({ def, done: false }));
  G.ownedRods = [0, 1, 2, 3];
  G.rod = 3;
  G.baitCounts = [9, 7, 11, 8, 6, 13];
  G.bait = 5;
  G.coins = 486;
  seedStagedLog(G, [
    [4, 1.24, 'Willow Dock', '07:12', true],
    [7, 1.86, 'Misty Cove', '08:03', true],
    [12, 2.14, 'Reed Shallows', '09:41', false],
    [8, 1.42, 'Stone Jetty', '11:18', false],
    [15, 3.08, 'Lantern Pier', '13:27', false],
    [10, 4.36, 'Deep Channel', '15:52', false],
    [6, 0.94, 'Lantern Pier', '17:36', false],
  ]);
  checkQuests(G);

  if (name === 'cover') {
    G.spot = 5; G.clockMin = 18 * 60 + 42; G.weather = 4; G.angle = 58;
    G.mode = 'fight';
    G.fish = speciesByIndex(23);           // the Lantern King, at dusk, on the Lantern Pier
    G.fishKg = 5.84;
    G.fishMood = 'leap'; G.leapT = 0.55;
    G.fishX = 782; G.fishY = WATER_Y - 108;
    G.bobberTo = { x: 902, y: WATER_Y + 4 };
    G.tension = 68; G.stamina = 42; G.fightDist = 14; G.fightMaxDist = 34;
    for (let i = 0; i < 34; i++) {
      G.splashes.push({
        x: 782 + Math.sin(i * 12.9898) * 74,
        y: WATER_Y - 4 - Math.abs(Math.cos(i * 7.233)) * 58,
        vx: 0, vy: 0, t: 0.2,
      });
    }
    G.ripples.push({ x: 782, y: WATER_Y + 8, r: 52, max: 80, t: 0.35 });
    G.ripples.push({ x: 782, y: WATER_Y + 8, r: 30, max: 60, t: 0.2 });
    setMessage('👑 The Lantern King is on the line — 5.84 kg of legend!');
  } else if (name === 'cast') {
    G.spot = 4; G.clockMin = 10 * 60 + 24; G.weather = 2; G.angle = 52;
    G.mode = 'casting'; G.power = 82; G.castT = 0.58;
    G.bobberFrom = { x: 525, y: 228 };
    G.bobberTo = { x: 952, y: WATER_Y + 6 };
    G.distance = 41; G.depthBand = 2;
    setMessage('Deep Channel, overcast — a full cast reaches the sturgeon drop-off.');
  } else if (name === 'logshop') {
    G.spot = 5; G.clockMin = 17 * 60 + 48; G.weather = 1; G.angle = 45;
    G.mode = 'ready'; G.overlay = 'logshop';
    setMessage('Sell the day’s catch, upgrade the rod, restock the bait.');
  } else if (name === 'dayend') {
    G.spot = 5; G.clockMin = DAY_END_MIN; G.weather = 4; G.angle = 45;
    G.mode = 'dayend';
    G.records = { bestDayWorth: Math.max(1240, dayWorthCoins(G)), biggestKg: 5.84, biggestName: 'Lantern King', daysFished: 6 };
    setMessage('Dusk. The lanterns are lit — day over.');
  }
}

const sceneParam = new URLSearchParams(window.location.search).get('scene');
if (sceneParam) stageScene(sceneParam);

let lastTimestamp = performance.now();
function frameLoop(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  if (!G.staged) updateGame(dt);
  renderGame();
  requestAnimationFrame(frameLoop);
}
requestAnimationFrame(frameLoop);
