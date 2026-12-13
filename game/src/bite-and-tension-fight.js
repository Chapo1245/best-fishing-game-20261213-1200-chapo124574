// The bite and the tension fight — the heart of the game.
// The fish cycles calm -> struggle -> leap. Reel while it is calm; let go
// while it fights or the line tension snaps. Reading the fish beats mashing.
'use strict';

function updateWaitingForBite(state, dt, rng) {
  state.waitT += dt;
  if (state.waitT >= state.biteIn) {
    const hour = Math.floor(state.clockMin / 60);
    state.fish = pickBitingSpecies(state.spot, baitByIndex(state.bait).tag, hour,
      state.depthBand, WEATHERS[state.weather], rng);
    state.fishKg = speciesWeightKg(state.fish, rng());
    state.mode = 'bite';
    state.biteT = 0;
    state.biteWindow = Math.max(0.55, 1.15 - state.fish.tier * 0.12);
    soundBite();
    spawnRipple(state, state.bobberTo.x, WATER_Y + 8, 40);
  }
}

function hookTheFish(state, rng) {
  state.mode = 'fight';
  state.fightDist = Math.max(8, state.distance);
  state.fightMaxDist = state.fightDist;
  state.tension = 18;
  state.stamina = 100;
  state.fishMood = 'calm';
  state.moodT = 0;
  state.moodFor = 1.4 + rng() * 1.2;
  state.fishX = state.bobberTo.x;
  state.fishY = WATER_Y + 46;
  state.leapT = 0;
  soundHook();
  spawnSplash(state, state.fishX, WATER_Y + 6, 16);
}

function nextFishMood(state, rng) {
  const r = rng();
  if (state.fishMood === 'calm') state.fishMood = r < 0.62 ? 'struggle' : 'leap';
  else state.fishMood = 'calm';
  state.moodT = 0;
  const base = state.fishMood === 'calm' ? 1.5 : state.fishMood === 'struggle' ? 1.25 : 0.95;
  state.moodFor = Math.max(0.55, base - state.fish.fight * 0.16) * (0.75 + rng() * 0.6);
  if (state.fishMood === 'leap') {
    state.leapT = 0;
    soundSplash(true);
    spawnSplash(state, state.fishX, WATER_Y + 4, 30);
  }
}

function updateTensionFight(state, dt, reeling, rng) {
  const rod = rodByIndex(state.rod);
  const fight = state.fish.fight;
  state.moodT += dt;
  if (state.moodT >= state.moodFor) nextFishMood(state, rng);
  if (state.fishMood === 'leap') state.leapT = Math.min(1, state.leapT + dt / state.moodFor);

  const moodLoad = state.fishMood === 'calm' ? 0.35 : state.fishMood === 'struggle' ? 1.5 : 2.3;
  if (reeling) {
    state.tension += dt * 34 * moodLoad * fight / rod.tension;
    const gain = state.fishMood === 'calm' ? 7.5 : state.fishMood === 'struggle' ? 2.2 : 0.4;
    state.fightDist -= dt * gain * rod.reel;
    state.stamina -= dt * (state.fishMood === 'calm' ? 7 : 2.5) * rod.reel;
    if (Math.random() < dt * 14) soundReelClick();
  } else {
    state.tension -= dt * 46;
    if (state.fishMood !== 'calm') state.fightDist += dt * 1.6 * fight;
    state.stamina = Math.min(100, state.stamina + dt * 1.6);
  }
  state.tension = Math.max(0, state.tension);
  state.stamina = Math.max(0, state.stamina);

  // The fish is dragged toward the pier as distance closes; it thrashes sideways.
  const closeness = 1 - state.fightDist / state.fightMaxDist;
  state.fishX = state.bobberTo.x + (520 - state.bobberTo.x) * closeness
    + Math.sin(state.time * (state.fishMood === 'calm' ? 2 : 7)) * (state.fishMood === 'calm' ? 8 : 26);
  if (state.fishMood === 'leap') {
    state.fishY = WATER_Y - Math.sin(state.leapT * Math.PI) * 120 + 10;
  } else {
    state.fishY = WATER_Y + 34 + Math.sin(state.time * 3.1) * 12 - closeness * 18;
  }
  if (state.fishMood !== 'calm' && Math.random() < dt * 9) {
    spawnSplash(state, state.fishX, WATER_Y + 4, 8);
  }

  if (state.tension >= 100) return 'snapped';
  if (state.fightDist <= 0 || state.stamina <= 0) return 'landed';
  if (state.fightDist > state.fightMaxDist + 22) return 'escaped';
  return null;
}

function moodInstruction(state) {
  if (state.fishMood === 'calm') return 'CALM — REEL! (hold SPACE)';
  if (state.fishMood === 'struggle') return 'FIGHTING — ease off!';
  return 'LEAPING — RELEASE THE LINE!';
}
