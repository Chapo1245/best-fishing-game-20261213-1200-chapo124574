// HUD: left panel (spot, weather, clock, gear), right panel (catch counter,
// coins, quests, mini log), tension + stamina bars, and the log/shop overlays.
// Big type throughout so everything reads when the screenshot is shrunk.
'use strict';

function panelBox(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(9,26,42,0.92)';
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,74,0.55)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 12); ctx.stroke();
}

function hudButton(ctx, state, x, y, w, h, label, action, active) {
  const prevAlign = ctx.textAlign;
  ctx.fillStyle = active ? '#e8a33a' : 'rgba(38,74,104,0.95)';
  roundRect(ctx, x, y, w, h, 7); ctx.fill();
  ctx.strokeStyle = active ? '#ffd24a' : 'rgba(160,200,230,0.5)';
  ctx.lineWidth = 1.6;
  roundRect(ctx, x, y, w, h, 7); ctx.stroke();
  ctx.fillStyle = active ? '#2a1c05' : '#eaf4fc';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 5);
  ctx.textAlign = prevAlign;
  state.buttons.push({ x, y, w, h, action });
}

function drawTitleAndBars(ctx, state) {
  ctx.fillStyle = 'rgba(9,26,42,0.88)';
  roundRect(ctx, 392, 10, 496, 52, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,74,0.6)'; ctx.lineWidth = 2;
  roundRect(ctx, 392, 10, 496, 52, 12); ctx.stroke();
  ctx.fillStyle = '#ffd24a';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('🎣 LANTERNLIGHT ANGLER', 640, 46);

  if (state.mode === 'fight') {
    // Tension bar: green -> amber -> red, snap at the end.
    panelBox(ctx, 412, 70, 456, 86);
    ctx.fillStyle = '#eaf4fc';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('LINE TENSION', 428, 94);
    ctx.textAlign = 'right';
    ctx.fillStyle = state.tension > 72 ? '#ff7a5a' : '#ffd24a';
    ctx.fillText(Math.round(state.tension) + '%', 852, 94);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    roundRect(ctx, 428, 100, 424, 16, 8); ctx.fill();
    const tGrad = ctx.createLinearGradient(428, 0, 852, 0);
    tGrad.addColorStop(0, '#4ade80'); tGrad.addColorStop(0.6, '#ffd24a'); tGrad.addColorStop(1, '#ff4a3a');
    ctx.fillStyle = tGrad;
    if (state.tension > 1) { roundRect(ctx, 428, 100, 424 * state.tension / 100, 16, 8); ctx.fill(); }
    ctx.fillStyle = '#eaf4fc';
    ctx.textAlign = 'left';
    ctx.fillText('FISH STAMINA', 428, 140);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    roundRect(ctx, 560, 126, 292, 14, 7); ctx.fill();
    ctx.fillStyle = '#5ec8ff';
    if (state.stamina > 1) { roundRect(ctx, 560, 126, 292 * state.stamina / 100, 14, 7); ctx.fill(); }
    ctx.fillStyle = state.fishMood === 'calm' ? '#7fe0a8' : '#ff9a5a';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(moodInstruction(state) + '   ·   ' + state.fightDist.toFixed(0) + ' m out', 640, 182);
  }
  if (state.mode === 'charging' || state.mode === 'casting') {
    panelBox(ctx, 452, 70, 376, 74);
    ctx.fillStyle = '#eaf4fc';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.mode === 'casting' ? 'CAST AWAY — watch the bobber!' : 'CAST POWER — release SPACE to throw!', 640, 96);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    roundRect(ctx, 472, 106, 336, 18, 9); ctx.fill();
    const pGrad = ctx.createLinearGradient(472, 0, 808, 0);
    pGrad.addColorStop(0, '#4ade80'); pGrad.addColorStop(0.7, '#ffd24a'); pGrad.addColorStop(1, '#ff7a3a');
    ctx.fillStyle = pGrad;
    if (state.power > 1) { roundRect(ctx, 472, 106, 336 * state.power / 100, 18, 9); ctx.fill(); }
    ctx.fillStyle = '#ffd24a';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(castDistanceMetres(state.power, rodByIndex(state.rod)) + ' m · ' +
      depthBandName(castDepthBand(state.power, spotByIndex(state.spot))), 640, 140);
  }
}

function drawLeftPanel(ctx, state) {
  panelBox(ctx, 8, 8, 226, 704);
  const spot = spotByIndex(state.spot);
  const weather = WEATHERS[state.weather];
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd24a';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('🕐 ' + formatClock(state.clockMin) + '  ' + dayPhaseName(state.clockMin), 22, 40);
  // Day progress bar 06:00 -> 20:00.
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, 22, 50, 198, 10, 5); ctx.fill();
  ctx.fillStyle = '#ffb84a';
  const dayT = (state.clockMin - DAY_START_MIN) / (DAY_END_MIN - DAY_START_MIN);
  roundRect(ctx, 22, 50, 198 * Math.max(0, Math.min(1, dayT)), 10, 5); ctx.fill();
  ctx.fillStyle = '#cfe4f2';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('06:00 dawn', 22, 78);
  ctx.textAlign = 'right';
  ctx.fillText('20:00 dusk', 220, 78);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#ffd24a';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(weather.icon + ' ' + weather.name, 22, 108);
  ctx.fillStyle = '#cfe4f2';
  ctx.font = '14px Georgia, serif';
  wrapText(ctx, weather.note, 22, 128, 198, 17);

  ctx.fillStyle = '#ffd24a';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('📍 FISHING SPOT (A/D)', 22, 178);
  SPOTS.forEach((s, i) => {
    hudButton(ctx, state, 18, 188 + i * 36, 206, 30,
      (i === state.spot ? '▶ ' : '') + s.name, 'spot:' + i, i === state.spot);
  });
  ctx.fillStyle = '#cfe4f2';
  ctx.font = '14px Georgia, serif';
  wrapText(ctx, spot.note + ' · ' + depthBandName(spot.depth) + ' water', 22, 424, 198, 17);

  ctx.fillStyle = '#ffd24a';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('🎣 ' + rodByIndex(state.rod).name, 22, 478);
  ctx.fillStyle = '#cfe4f2';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Cast×' + rodByIndex(state.rod).cast + ' Reel×' + rodByIndex(state.rod).reel +
    ' Line×' + rodByIndex(state.rod).tension, 22, 498);

  ctx.fillStyle = '#ffd24a';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('🪱 BAIT (keys 1–6)', 22, 530);
  BAITS.forEach((b, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    hudButton(ctx, state, 18 + col * 106, 540 + row * 38, 100, 32,
      (i + 1) + ' ' + b.name.split(' ')[1] + ' ×' + state.baitCounts[i], 'bait:' + i, i === state.bait);
  });
  ctx.fillStyle = '#cfe4f2';
  ctx.font = '14px Georgia, serif';
  wrapText(ctx, baitByIndex(state.bait).name + ': ' + baitByIndex(state.bait).note, 22, 668, 198, 17);
}

function drawRightPanel(ctx, state) {
  panelBox(ctx, 1046, 8, 226, 704);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd24a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('🐟 CATCHES: ' + state.log.length, 1060, 42);
  ctx.fillStyle = '#eaf4fc';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('⚖ Total ' + state.totalKg.toFixed(2) + ' kg', 1060, 70);
  ctx.fillText('🪙 Coins ' + state.coins, 1060, 96);
  ctx.fillText('🧺 Unsold ' + unsoldValue(state) + 'c', 1060, 122);
  ctx.fillStyle = '#7fe0a8';
  ctx.fillText('★ Day worth ' + dayWorthCoins(state) + 'c', 1060, 148);
  if (state.biggestKg > 0) {
    ctx.fillStyle = '#cfe4f2';
    ctx.font = '14px Georgia, serif';
    wrapText(ctx, 'Biggest: ' + state.biggestName + ' ' + state.biggestKg.toFixed(2) + ' kg', 1060, 172, 198, 17);
  }

  ctx.fillStyle = '#ffd24a';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('📜 DAILY QUESTS', 1060, 226);
  state.quests.forEach((q, i) => {
    const y = 236 + i * 52;
    ctx.fillStyle = q.done ? '#7fe0a8' : '#eaf4fc';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText((q.done ? '✓ ' : '○ ') + q.def.name, 1060, y + 16);
    ctx.fillStyle = '#cfe4f2';
    ctx.font = '14px Georgia, serif';
    ctx.fillText(questProgressText(state, q) + ' · reward ' + q.def.reward + 'c', 1078, y + 36);
  });

  ctx.fillStyle = '#ffd24a';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('📖 CATCH LOG', 1060, 412);
  if (state.log.length === 0) {
    ctx.fillStyle = '#cfe4f2';
    ctx.font = '15px Georgia, serif';
    wrapText(ctx, 'No fish yet — hold SPACE to cast!', 1060, 438, 198, 19);
  }
  state.log.slice(0, 6).forEach((c, i) => {
    const y = 428 + i * 40;
    ctx.fillStyle = RARITY_COLORS[c.tier];
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(c.name, 1060, y + 15);
    ctx.fillStyle = '#cfe4f2';
    ctx.font = '14px Georgia, serif';
    ctx.fillText(c.kg.toFixed(2) + ' kg · ' + c.value + 'c · ' + c.time + (c.sold ? ' · sold' : ''), 1060, y + 33);
  });

  hudButton(ctx, state, 1056, 676, 96, 30, '📖 Log (L)', 'openlog', state.overlay === 'log');
  hudButton(ctx, state, 1160, 676, 102, 30, '🏪 Shop (B)', 'openshop', state.overlay === 'shop');
}

function drawBottomStrip(ctx, state) {
  ctx.fillStyle = 'rgba(9,26,42,0.92)';
  roundRect(ctx, 242, 652, 796, 60, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,74,0.45)'; ctx.lineWidth = 1.6;
  roundRect(ctx, 242, 652, 796, 60, 10); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd24a';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(state.message, 640, 678);
  ctx.fillStyle = '#cfe4f2';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('A/D spot · W/S angle ' + Math.round(state.angle) + '° · HOLD SPACE cast/reel · 1–6 bait · L log · B shop · P pause · R restart', 640, 700);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word; yy += lineHeight;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

function drawCaughtBanner(ctx, state) {
  if (state.mode !== 'caught') return;
  const c = state.log[0];
  panelBox(ctx, 392, 196, 496, 118);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd24a';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('🎉 LANDED!', 640, 236);
  ctx.fillStyle = RARITY_COLORS[c.tier];
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(c.name + ' — ' + c.rarity, 640, 268);
  ctx.fillStyle = '#eaf4fc';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(c.kg.toFixed(2) + ' kg · worth ' + c.value + ' coins · catch #' + state.log.length, 640, 296);
}

function drawLogOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(4,14,24,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panelBox(ctx, 282, 56, 716, 608);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd24a';
  ctx.font = 'bold 32px Georgia, serif';
  ctx.fillText('📖 CATCH LOG — what the day was worth', 640, 102);
  ctx.fillStyle = '#eaf4fc';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(state.log.length + ' fish · ' + state.totalKg.toFixed(2) + ' kg · unsold ' +
    unsoldValue(state) + 'c · day worth ' + dayWorthCoins(state) + 'c', 640, 132);
  ctx.textAlign = 'left';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillStyle = '#ffd24a';
  ctx.fillText('TIME', 322, 166); ctx.fillText('FISH', 402, 166);
  ctx.fillText('RARITY', 640, 166); ctx.fillText('WEIGHT', 742, 166);
  ctx.fillText('VALUE', 838, 166); ctx.fillText('SPOT', 918, 166);
  state.log.slice(0, 13).forEach((c, i) => {
    const y = 196 + i * 32;
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = '#cfe4f2';
    ctx.fillText(c.time, 322, y);
    ctx.fillStyle = RARITY_COLORS[c.tier];
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(c.name, 402, y);
    ctx.fillText(c.rarity, 640, y);
    ctx.fillStyle = '#eaf4fc';
    ctx.font = '16px Georgia, serif';
    ctx.fillText(c.kg.toFixed(2) + ' kg', 742, y);
    ctx.fillText(c.value + 'c' + (c.sold ? ' ✓' : ''), 838, y);
    ctx.fillText(c.spot, 918, y);
  });
  if (state.log.length === 0) {
    ctx.fillStyle = '#cfe4f2';
    ctx.font = '18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Nothing caught yet today.', 640, 240);
  }
  hudButton(ctx, state, 470, 606, 340, 40, 'Close log (L / Esc)', 'closeoverlay', false);
}

function drawShopOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(4,14,24,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panelBox(ctx, 252, 40, 776, 640);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd24a';
  ctx.font = 'bold 32px Georgia, serif';
  ctx.fillText('🏪 LANTERN PIER TACKLE SHOP', 640, 84);
  ctx.fillStyle = '#eaf4fc';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('🪙 ' + state.coins + ' coins · unsold catch worth ' + unsoldValue(state) + 'c', 640, 114);
  hudButton(ctx, state, 440, 126, 400, 42,
    '💰 SELL ALL FISH  +' + unsoldValue(state) + ' coins', 'sellall', unsoldValue(state) > 0);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd24a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('🎣 RODS — better cast, reel & line', 292, 206);
  RODS.forEach((r, i) => {
    const y = 218 + i * 46;
    const owned = state.ownedRods.includes(i);
    ctx.fillStyle = i === state.rod ? '#7fe0a8' : '#eaf4fc';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(r.name + (i === state.rod ? '  (equipped)' : owned ? '  (owned)' : ''), 292, y + 20);
    ctx.fillStyle = '#cfe4f2';
    ctx.font = '14px Georgia, serif';
    ctx.fillText(r.note + ' · cast ×' + r.cast + ' reel ×' + r.reel + ' line ×' + r.tension, 292, y + 38);
    hudButton(ctx, state, 842, y, 146, 38,
      owned ? (i === state.rod ? 'Equipped' : 'Equip') : r.price + ' coins', 'rod:' + i, i === state.rod);
  });

  ctx.fillStyle = '#ffd24a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('🪱 BAIT PACKS ×10 — match the fish you hunt', 292, 472);
  BAITS.forEach((b, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 292 + col * 360, y = 484 + row * 52;
    ctx.fillStyle = i === state.bait ? '#7fe0a8' : '#eaf4fc';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(b.name + ' ×' + state.baitCounts[i], x, y + 18);
    ctx.fillStyle = '#cfe4f2';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(b.note, x, y + 36);
    hudButton(ctx, state, x + 238, y, 104, 36, b.price + ' coins', 'buybait:' + i, false);
  });
  hudButton(ctx, state, 470, 644 - 22, 340, 38, 'Close shop (B / Esc)', 'closeoverlay', false);
}

function drawDayEndOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(4,14,24,0.66)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panelBox(ctx, 352, 46, 576, 628);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd24a';
  ctx.font = 'bold 38px Georgia, serif';
  ctx.fillText('🌇 DAY’S END', 640, 106);
  ctx.fillStyle = '#eaf4fc';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('The lanterns are lit. Here is what the day was worth:', 640, 140);
  const rows = [
    ['🐟 Fish caught', String(state.log.length)],
    ['⚖ Total weight', state.totalKg.toFixed(2) + ' kg'],
    ['🏆 Biggest fish', state.biggestKg > 0 ? state.biggestName + ' · ' + state.biggestKg.toFixed(2) + ' kg' : '—'],
    ['💰 Sold at shop', state.daySoldValue + ' coins'],
    ['🧺 Still in bucket', unsoldValue(state) + ' coins'],
    ['★ DAY WORTH', dayWorthCoins(state) + ' coins'],
    ['📜 Quests done', state.quests.filter((q) => q.done).length + ' / ' + state.quests.length],
    ['🪙 Coins in pocket', String(state.coins)],
  ];
  rows.forEach((row, i) => {
    const y = 190 + i * 42;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#cfe4f2';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(row[0], 412, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = i === 5 ? '#7fe0a8' : '#ffffff';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText(row[1], 868, y);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd24a';
  ctx.font = 'bold 16px Georgia, serif';
  const rec = state.records || loadRecords();
  ctx.fillText('Records: best day ' + rec.bestDayWorth + 'c · biggest ' +
    (rec.biggestKg ? rec.biggestName + ' ' + rec.biggestKg.toFixed(2) + ' kg' : '—') +
    ' · ' + rec.daysFished + ' days', 640, 528);
  ctx.fillStyle = '#cfe4f2';
  ctx.font = '16px Georgia, serif';
  const topCatch = state.log.slice().sort((a, b) => b.value - a.value)[0];
  ctx.fillText(topCatch ? 'Most valuable: ' + topCatch.name + ' · ' + topCatch.value + ' coins · ' + topCatch.spot : 'No catch today — the fish win this round.', 640, 558);
  hudButton(ctx, state, 460, 580, 360, 48, '🌅 FISH A NEW DAY (R)', 'restart', true);
}
