// The pier, the angler with a bending rod, the fishing line, the bobber,
// and every fish drawn in its own species colours and pattern.
'use strict';

function drawFishShape(ctx, x, y, length, dir, sp, wiggle) {
  const h = length * 0.42;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate(Math.sin(wiggle) * 0.08);
  // Tail, sweeping with the wiggle.
  const tailSweep = Math.sin(wiggle * 1.6) * length * 0.16;
  ctx.fillStyle = sp.body;
  ctx.beginPath();
  ctx.moveTo(-length * 0.42, 0);
  ctx.lineTo(-length * 0.72, -h * 0.62 + tailSweep);
  ctx.lineTo(-length * 0.62, tailSweep * 0.4);
  ctx.lineTo(-length * 0.72, h * 0.62 + tailSweep);
  ctx.closePath(); ctx.fill();
  // Body.
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, sp.body);
  grad.addColorStop(0.62, sp.body);
  grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(length * 0.52, 0);
  ctx.quadraticCurveTo(length * 0.18, -h * 0.58, -length * 0.28, -h * 0.4);
  ctx.quadraticCurveTo(-length * 0.5, 0, -length * 0.28, h * 0.4);
  ctx.quadraticCurveTo(length * 0.18, h * 0.58, length * 0.52, 0);
  ctx.fill();
  // Dorsal fin.
  ctx.fillStyle = sp.body;
  ctx.beginPath();
  ctx.moveTo(-length * 0.05, -h * 0.44);
  ctx.quadraticCurveTo(length * 0.12, -h * 0.86, length * 0.3, -h * 0.4);
  ctx.closePath(); ctx.fill();
  // Pattern: stripes, spots or scale arcs, in a darker shade of the body.
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(20,30,45,0.35)';
  ctx.strokeStyle = 'rgba(20,30,45,0.35)';
  if (sp.pattern === 'stripes') {
    for (let i = 0; i < 4; i++) ctx.fillRect(-length * 0.28 + i * length * 0.17, -h / 2, length * 0.07, h);
  } else if (sp.pattern === 'spots') {
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(-length * 0.3 + (i % 4) * length * 0.2, -h * 0.22 + Math.floor(i / 4) * h * 0.4, length * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'scales') {
    ctx.lineWidth = 1.6;
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(-length * 0.32 + i * length * 0.16, -h * 0.28 + r * h * 0.28, length * 0.09, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  }
  ctx.restore();
  // Gill, eye, mouth.
  ctx.strokeStyle = 'rgba(20,30,45,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(length * 0.26, 0, h * 0.34, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(length * 0.36, -h * 0.14, length * 0.055, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#16222e';
  ctx.beginPath(); ctx.arc(length * 0.38, -h * 0.14, length * 0.03, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,45,0.6)';
  ctx.beginPath();
  ctx.arc(length * 0.47, h * 0.08, length * 0.05, 0.4, 2.4);
  ctx.stroke();
  ctx.restore();
}

function drawPierAndAngler(ctx, state) {
  // Wooden pier from the left bank.
  ctx.fillStyle = '#7a5636';
  ctx.fillRect(SCENE_X, WATER_Y - 26, 250, 14);
  ctx.fillStyle = '#8f683f';
  for (let i = 0; i < 8; i++) ctx.fillRect(SCENE_X + 4 + i * 31, WATER_Y - 26, 26, 5);
  ctx.fillStyle = '#5d4026';
  [SCENE_X + 24, SCENE_X + 118, SCENE_X + 222].forEach((px) => ctx.fillRect(px, WATER_Y - 14, 13, 96));
  // Lantern posts glowing toward dusk.
  const lanternGlow = 0.35 + (1 - sunHeight(state.clockMin)) * 0.65;
  [SCENE_X + 34, SCENE_X + 228].forEach((px) => {
    ctx.fillStyle = '#4a3826';
    ctx.fillRect(px, WATER_Y - 108, 6, 84);
    const g = ctx.createRadialGradient(px + 3, WATER_Y - 118, 2, px + 3, WATER_Y - 118, 44);
    g.addColorStop(0, 'rgba(255,205,92,' + (0.9 * lanternGlow) + ')');
    g.addColorStop(1, 'rgba(255,205,92,0)');
    ctx.fillStyle = g;
    ctx.fillRect(px - 42, WATER_Y - 162, 90, 90);
    ctx.fillStyle = '#ffdf8a';
    roundRect(ctx, px - 6, WATER_Y - 130, 18, 24, 4); ctx.fill();
    ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 2;
    roundRect(ctx, px - 6, WATER_Y - 130, 18, 24, 4); ctx.stroke();
  });
  // Tackle box and bucket of the day's catch beside the angler.
  ctx.fillStyle = '#b8452e';
  roundRect(ctx, 372, WATER_Y - 56, 52, 30, 5); ctx.fill();
  ctx.fillStyle = '#8f3320';
  ctx.fillRect(372, WATER_Y - 56, 52, 8);
  ctx.fillStyle = '#3f6d8e';
  ctx.beginPath();
  ctx.moveTo(312, WATER_Y - 62); ctx.lineTo(356, WATER_Y - 62);
  ctx.lineTo(350, WATER_Y - 26); ctx.lineTo(318, WATER_Y - 26);
  ctx.closePath(); ctx.fill();
  if (state.log.length > 0) {
    const last = speciesByIndex(SPECIES.findIndex((s) => s[0] === state.log[0].name));
    drawFishShape(ctx, 334, WATER_Y - 66, 44, 1, last, state.time * 3);
  }

  // The angler: boots, coat, hat, arms to the rod handle.
  const ax = 452, ay = WATER_Y - 26;
  const lean = state.mode === 'fight' ? -7 - state.tension * 0.06 : state.mode === 'charging' ? 5 : 0;
  ctx.strokeStyle = '#2e4055';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax - 4, ay - 52); ctx.lineTo(ax - 14, ay - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 6, ay - 52); ctx.lineTo(ax + 18, ay - 2); ctx.stroke();
  ctx.fillStyle = '#22303f';
  ctx.fillRect(ax - 24, ay - 8, 20, 8);
  ctx.fillRect(ax + 10, ay - 8, 20, 8);
  ctx.fillStyle = '#c9552e';
  ctx.beginPath();
  ctx.moveTo(ax - 17, ay - 50);
  ctx.quadraticCurveTo(ax - 20 + lean, ay - 102, ax + lean, ay - 108);
  ctx.quadraticCurveTo(ax + 20 + lean, ay - 102, ax + 17, ay - 50);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(ax + 3 + lean, ay - 122, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b64a';
  ctx.beginPath(); ctx.ellipse(ax + 3 + lean, ay - 132, 25, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(ax + 3 + lean, ay - 134, 13, Math.PI, 0); ctx.fill();
  // Arms reaching to the rod handle.
  const hx = ax + 26 + lean, hy = ay - 84;
  ctx.strokeStyle = '#c9552e';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(ax + 8 + lean, ay - 98); ctx.lineTo(hx, hy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 2 + lean, ay - 92); ctx.lineTo(hx - 12, hy + 12); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(hx, hy, 6, 0, Math.PI * 2); ctx.fill();

  drawBendingRodAndLine(ctx, state, hx, hy);
}

function drawBendingRodAndLine(ctx, state, hx, hy) {
  // Rod bends with tension (or winds back while charging a cast).
  let tipX = rodTipX(state), tipY = rodTipY(state);
  let bend = 0;
  if (state.mode === 'fight') bend = 14 + state.tension * 0.55;
  if (state.mode === 'charging') bend = -state.power * 0.35;
  tipX += bend * 0.7;
  tipY += bend;
  const midX = (hx + tipX) / 2 + bend * 0.4;
  const midY = (hy + tipY) / 2 - 12 + bend * 0.35;
  ctx.strokeStyle = '#5d4026';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(hx - 14, hy + 14); ctx.lineTo(hx, hy); ctx.stroke();
  ctx.strokeStyle = '#7a4a28';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.quadraticCurveTo(midX, midY, tipX, tipY);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#2e4055';
  ctx.beginPath(); ctx.arc(hx - 2, hy + 12, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9d6e2';
  ctx.beginPath(); ctx.arc(hx - 2, hy + 12, 3.4, 0, Math.PI * 2); ctx.fill();

  // The line: to the bobber, or taut to the fighting fish's mouth.
  let end = null;
  if (state.mode === 'fight' || state.mode === 'caught') {
    end = { x: state.fishX - 34, y: state.fishY - 2 };
  } else if (['casting', 'waiting', 'bite'].includes(state.mode)) {
    end = bobberPosition(state);
  }
  if (end) {
    const sag = state.mode === 'fight' ? Math.max(0, 26 - state.tension * 0.3) : 34;
    ctx.strokeStyle = state.mode === 'fight' && state.tension > 72 ? '#ff5a4a' : 'rgba(245,250,255,0.95)';
    ctx.lineWidth = state.mode === 'fight' ? 2.4 : 1.8;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.quadraticCurveTo((tipX + end.x) / 2, Math.max(tipY, end.y) + sag, end.x, end.y);
    ctx.stroke();
  }
  if (['casting', 'waiting', 'bite'].includes(state.mode)) {
    const b = bobberPosition(state);
    ctx.fillStyle = '#e23b2e';
    ctx.beginPath(); ctx.arc(b.x, b.y, 8, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(b.x, b.y, 8, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = '#33414f'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(b.x, b.y, 8, 0, Math.PI * 2); ctx.stroke();
    if (state.mode === 'bite') {
      ctx.fillStyle = '#ffd24a';
      ctx.font = 'bold 54px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 6;
      ctx.strokeText('!', b.x, b.y - 34);
      ctx.fillText('!', b.x, b.y - 34);
    }
  }
}

function drawFightingFish(ctx, state) {
  if (state.mode !== 'fight' && state.mode !== 'caught') return;
  const size = 74 + Math.min(90, state.fishKg * 11);
  const dir = state.fishMood === 'leap' ? -1 : -1;
  const tilt = state.fishMood === 'leap' ? Math.sin(state.leapT * Math.PI) * -0.5 : 0;
  ctx.save();
  ctx.translate(state.fishX, state.fishY);
  ctx.rotate(tilt);
  ctx.translate(-state.fishX, -state.fishY);
  drawFishShape(ctx, state.fishX, state.fishY, size, dir, state.fish, state.time * 9);
  ctx.restore();
  // Name plate over the fish so the species reads at a glance.
  ctx.font = 'bold 19px Georgia, serif';
  const label = state.fish.name + ' · ' + state.fishKg.toFixed(2) + ' kg';
  const w = ctx.measureText(label).width + 22;
  ctx.fillStyle = 'rgba(10,28,44,0.82)';
  roundRect(ctx, state.fishX - w / 2, state.fishY - size * 0.42 - 40, w, 30, 8); ctx.fill();
  ctx.fillStyle = RARITY_COLORS[state.fish.tier];
  ctx.textAlign = 'center';
  ctx.fillText(label, state.fishX, state.fishY - size * 0.42 - 18);
}
