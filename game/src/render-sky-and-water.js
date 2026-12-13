// Painting the world: sky by the clock, sun, clouds, hills, layered water
// with visible fish swimming under the surface, rain, ripples and splashes.
'use strict';

const VIEW_W = 1280;
const VIEW_H = 720;
const WATER_Y = 398;
const SCENE_X = 242;
const SCENE_R = 1038;

function lerpColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.substr(i, 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.substr(i, 2), 16));
  const mix = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return 'rgb(' + mix.join(',') + ')';
}

function drawSkyAndSun(ctx, state) {
  const sun = sunHeight(state.clockMin);
  const top = lerpColor('#2c3e70', '#3f9fd8', sun);
  const horizon = lerpColor('#f2a65a', '#cdeffb', sun);
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, top);
  grad.addColorStop(1, horizon);
  ctx.fillStyle = grad;
  ctx.fillRect(SCENE_X, 0, SCENE_R - SCENE_X, WATER_Y);

  const dayT = (state.clockMin - DAY_START_MIN) / (DAY_END_MIN - DAY_START_MIN);
  const sunX = SCENE_X + 90 + dayT * (SCENE_R - SCENE_X - 180);
  const sunY = WATER_Y - 40 - sun * 250;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 110);
  glow.addColorStop(0, 'rgba(255,236,170,0.95)');
  glow.addColorStop(0.35, 'rgba(255,214,110,0.45)');
  glow.addColorStop(1, 'rgba(255,214,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 115, sunY - 115, 230, 230);
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd24a';
  ctx.beginPath(); ctx.arc(sunX, sunY, 24, 0, Math.PI * 2); ctx.fill();

  // Drifting clouds, darker when the weather turns.
  const cloudShade = state.weather === 3 ? 'rgba(90,105,125,0.85)'
    : state.weather === 2 ? 'rgba(200,212,224,0.9)' : 'rgba(255,255,255,0.92)';
  ctx.fillStyle = cloudShade;
  for (let i = 0; i < 6; i++) {
    const cx = SCENE_X + ((i * 173 + state.time * (6 + i * 2)) % (SCENE_R - SCENE_X + 160)) - 80;
    const cy = 52 + (i % 3) * 44 + Math.sin(state.time * 0.4 + i) * 4;
    drawCloud(ctx, cx, cy, 34 + (i % 3) * 12);
  }
  // Birds at dawn and dusk.
  if (sun < 0.45) {
    ctx.strokeStyle = 'rgba(30,40,60,0.8)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 5; i++) {
      const bx = SCENE_X + 120 + i * 90 + Math.sin(state.time + i * 2) * 14;
      const by = 92 + (i % 2) * 30 + Math.cos(state.time * 1.3 + i) * 6;
      const flap = Math.sin(state.time * 6 + i * 1.7) * 6;
      ctx.beginPath();
      ctx.moveTo(bx - 13, by - flap); ctx.quadraticCurveTo(bx - 4, by + 3, bx, by);
      ctx.quadraticCurveTo(bx + 4, by + 3, bx + 13, by - flap);
      ctx.stroke();
    }
  }
}

function drawCloud(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r * 0.62, 0, Math.PI * 2);
  ctx.arc(x + r * 0.55, y + r * 0.12, r * 0.48, 0, Math.PI * 2);
  ctx.arc(x - r * 0.55, y + r * 0.14, r * 0.44, 0, Math.PI * 2);
  ctx.arc(x + r * 0.1, y - r * 0.3, r * 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawHillsAndShore(ctx, state) {
  const spot = spotByIndex(state.spot);
  ctx.fillStyle = lerpColor('#33566e', '#5a8a72', sunHeight(state.clockMin));
  ctx.beginPath();
  ctx.moveTo(SCENE_X, WATER_Y);
  ctx.quadraticCurveTo(SCENE_X + 150, WATER_Y - 118, SCENE_X + 330, WATER_Y - 62);
  ctx.quadraticCurveTo(SCENE_X + 520, WATER_Y - 128, SCENE_R, WATER_Y - 70);
  ctx.lineTo(SCENE_R, WATER_Y);
  ctx.closePath(); ctx.fill();
  // Pine silhouettes on the far shore.
  ctx.fillStyle = 'rgba(24,58,44,0.9)';
  for (let i = 0; i < 14; i++) {
    const tx = SCENE_X + 26 + i * 57 + (i * 37) % 23;
    const ty = WATER_Y - 58 - ((i * 53) % 44);
    const th = 34 + (i * 29) % 26;
    ctx.beginPath();
    ctx.moveTo(tx, ty - th); ctx.lineTo(tx - 11, ty); ctx.lineTo(tx + 11, ty);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(tx - 2, ty, 4, 8);
  }
  // Spot signpost on the shore.
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(SCENE_R - 128, WATER_Y - 96, 7, 62);
  ctx.fillStyle = '#8a6238';
  roundRect(ctx, SCENE_R - 196, WATER_Y - 128, 150, 34, 6); ctx.fill();
  ctx.fillStyle = '#fff6dd';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(spot.name, SCENE_R - 121, WATER_Y - 106);
}

function drawWaterAndSwimmingFish(ctx, state) {
  const spot = spotByIndex(state.spot);
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, VIEW_H);
  grad.addColorStop(0, spot.hue);
  grad.addColorStop(0.45, lerpColor(spot.hue, '#0d3552', 0.55));
  grad.addColorStop(1, '#082a44');
  ctx.fillStyle = grad;
  ctx.fillRect(SCENE_X, WATER_Y, SCENE_R - SCENE_X, VIEW_H - WATER_Y);

  // Light rays slanting into the depths.
  ctx.save();
  ctx.globalAlpha = 0.10 + sunHeight(state.clockMin) * 0.12;
  ctx.fillStyle = '#fff8d8';
  for (let i = 0; i < 5; i++) {
    const rx = SCENE_X + 90 + i * 165 + Math.sin(state.time * 0.5 + i) * 16;
    ctx.beginPath();
    ctx.moveTo(rx, WATER_Y); ctx.lineTo(rx + 42, WATER_Y);
    ctx.lineTo(rx + 120, VIEW_H); ctx.lineTo(rx + 30, VIEW_H);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // Ambient fish of this spot swimming visibly below the surface.
  const locals = SPECIES.map((_, i) => speciesByIndex(i)).filter((sp) => sp.spots.includes(state.spot));
  for (let i = 0; i < 9; i++) {
    const sp = locals[i % locals.length];
    const speed = 14 + (i % 4) * 7;
    const span = SCENE_R - SCENE_X + 140;
    let fx = SCENE_X - 70 + ((i * 211 + state.time * speed) % span);
    let dir = 1;
    if (i % 2 === 1) { fx = SCENE_R + 70 - ((i * 197 + state.time * speed) % span); dir = -1; }
    const fy = WATER_Y + 44 + (i % 4) * 52 + Math.sin(state.time * 1.6 + i * 2.1) * 10;
    ctx.save();
    ctx.globalAlpha = 0.55;
    drawFishShape(ctx, fx, fy, 30 + (i % 3) * 13, dir, sp, state.time * 6 + i);
    ctx.restore();
  }

  // Surface sparkle and wave lines.
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    ctx.beginPath();
    for (let x = SCENE_X; x <= SCENE_R; x += 14) {
      const y = WATER_Y + 3 + row * 17 + Math.sin(x * 0.045 + state.time * 2.2 + row * 1.7) * 2.6;
      if (x === SCENE_X) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.globalAlpha = 0.75 - row * 0.16;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  if (state.weather === 3) drawRain(ctx, state);
  drawRipplesAndSplashes(ctx, state);
}

function drawRain(ctx, state) {
  ctx.strokeStyle = 'rgba(210,235,255,0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const rx = SCENE_X + ((i * 97 + state.time * 260) % (SCENE_R - SCENE_X));
    const ry = (i * 61 + state.time * 520) % WATER_Y;
    ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 15);
  }
  ctx.stroke();
}

function spawnRipple(state, x, y, radius) {
  state.ripples.push({ x, y, r: 4, max: radius, t: 0 });
}
function spawnSplash(state, x, y, drops) {
  for (let i = 0; i < drops; i++) {
    state.splashes.push({
      x, y, vx: (Math.random() - 0.5) * 190, vy: -60 - Math.random() * 170, t: 0,
    });
  }
}

function drawRipplesAndSplashes(ctx, state) {
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  for (const r of state.ripples) {
    ctx.globalAlpha = Math.max(0, 0.85 - r.t);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(235,250,255,0.95)';
  for (const d of state.splashes) {
    ctx.beginPath();
    ctx.arc(d.x, d.y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function updateWaterEffects(state, dt) {
  for (const r of state.ripples) { r.t += dt * 1.4; r.r += dt * r.max * 1.5; }
  state.ripples = state.ripples.filter((r) => r.t < 1);
  for (const d of state.splashes) {
    d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 620 * dt;
  }
  state.splashes = state.splashes.filter((d) => d.t < 0.75);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
