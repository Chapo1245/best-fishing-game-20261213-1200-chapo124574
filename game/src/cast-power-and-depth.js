// Casting: hold to charge power, set the angle, release to throw.
// Power + rod decide distance; distance + spot decide the depth band the
// bait sinks to — and depth decides which species can find it.
'use strict';

function castDistanceMetres(power, rod) {
  return Math.round((6 + power * 0.34) * rod.cast);
}

function castDepthBand(power, spot) {
  // A gentle cast stays shallow; a full-power cast at a deep spot reaches the bottom.
  const reach = power / 100 + spot.depth * 0.28;
  if (reach < 0.55) return 0;
  if (reach < 1.05) return 1;
  return 2;
}

function bobberLandingX(power, rod) {
  // Scene space: the pier ends near x=470, open water runs to the right panel.
  return 520 + Math.min(470, castDistanceMetres(power, rod) * 10.5);
}

function startChargingCast(state) {
  state.mode = 'charging';
  state.power = 0;
  state.powerDir = 1;
}

function updateChargingCast(state, dt) {
  state.power += state.powerDir * dt * 95;
  if (state.power >= 100) { state.power = 100; state.powerDir = -1; }
  if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
}

function releaseCast(state, rng) {
  const rod = rodByIndex(state.rod);
  const spot = spotByIndex(state.spot);
  const bait = baitByIndex(state.bait);
  state.mode = 'casting';
  state.castT = 0;
  state.bobberFrom = { x: rodTipX(state), y: rodTipY(state) };
  state.bobberTo = { x: bobberLandingX(state.power, rod), y: WATER_Y + 6 };
  state.distance = castDistanceMetres(state.power, rod);
  state.depthBand = castDepthBand(state.power, spot);
  state.baitCounts[state.bait] = Math.max(0, state.baitCounts[state.bait] - 1);
  state.biteIn = biteWaitSeconds(spot, WEATHERS[state.weather], bait.power, rng);
  soundCast();
}

function updateCastFlight(state, dt) {
  state.castT += dt / 0.85;
  if (state.castT >= 1) {
    state.castT = 1;
    state.mode = 'waiting';
    state.waitT = 0;
    soundPlop();
    spawnRipple(state, state.bobberTo.x, WATER_Y + 8, 26);
  }
}

function bobberPosition(state) {
  if (state.mode === 'casting') {
    const t = state.castT;
    const x = state.bobberFrom.x + (state.bobberTo.x - state.bobberFrom.x) * t;
    const arc = Math.sin(t * Math.PI) * (90 + state.angle * 1.6);
    const y = state.bobberFrom.y + (state.bobberTo.y - state.bobberFrom.y) * t - arc;
    return { x, y };
  }
  const dip = state.mode === 'bite' ? 12 : Math.sin(state.time * 2.4) * 3;
  return { x: state.bobberTo.x, y: WATER_Y + 4 + dip };
}

function rodTipX(state) { return 452 + Math.cos(state.angle * Math.PI / 180) * 118; }
function rodTipY(state) { return 318 - Math.sin(state.angle * Math.PI / 180) * 118; }
