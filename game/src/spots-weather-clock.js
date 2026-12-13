// Six named fishing spots, five weathers, and the day clock that drives them.
// Spot depth, the hour, and the weather all change which fish bite and how fast.
'use strict';

const SPOTS = [
  { name: 'Willow Dock',    depth: 1, hue: '#2e7d6b', sky: '#8fd0e8', note: 'Perch & pike under the willows',   bite: 1.0 },
  { name: 'Reed Shallows',  depth: 0, hue: '#3f9e63', sky: '#a5dcf0', note: 'Koi and roach in the reeds',       bite: 1.15 },
  { name: 'Stone Jetty',    depth: 1, hue: '#2a6a9a', sky: '#93c8e8', note: 'Mackerel run past the stones',     bite: 1.0 },
  { name: 'Misty Cove',     depth: 2, hue: '#3a7a8a', sky: '#b8d4dc', note: 'Trout and eels in the mist',       bite: 0.9 },
  { name: 'Deep Channel',   depth: 2, hue: '#1d4e7a', sky: '#7ab5dd', note: 'Sturgeon patrol the drop-off',     bite: 0.85 },
  { name: 'Lantern Pier',   depth: 1, hue: '#27567d', sky: '#f2b879', note: 'The Lantern King wakes at dusk',   bite: 1.05 },
];

const WEATHERS = [
  { name: 'Sunny',       icon: '☀', bite: 1.0,  rareBoost: 1.0, calmBoost: 1.2, note: 'Calm fish feed steadily' },
  { name: 'Breezy',      icon: '≋', bite: 1.15, rareBoost: 1.2, calmBoost: 1.0, note: 'Ripples hide your line' },
  { name: 'Overcast',    icon: '☁', bite: 1.25, rareBoost: 1.5, calmBoost: 1.0, note: 'Bold fish rise to feed' },
  { name: 'Light Rain',  icon: '☂', bite: 1.4,  rareBoost: 1.9, calmBoost: 0.8, note: 'Rain wakes the rare ones' },
  { name: 'Golden Calm', icon: '✦', bite: 0.9,  rareBoost: 2.4, calmBoost: 0.7, note: 'A hush — legends stir' },
];

const DAY_START_MIN = 6 * 60;    // 06:00, first light
const DAY_END_MIN = 20 * 60;     // 20:00, lanterns out
const MINUTES_PER_SECOND = 3.2;  // a full day plays in about four and a half minutes

function spotByIndex(i) { return SPOTS[((i % SPOTS.length) + SPOTS.length) % SPOTS.length]; }

function formatClock(minutes) {
  const m = Math.max(0, Math.min(24 * 60 - 1, Math.floor(minutes)));
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return hh + ':' + mm;
}

function dayPhaseName(minutes) {
  if (minutes < 8 * 60) return 'Dawn';
  if (minutes < 11 * 60) return 'Morning';
  if (minutes < 15 * 60) return 'Midday';
  if (minutes < 18 * 60) return 'Afternoon';
  if (minutes < 19 * 60 + 30) return 'Golden hour';
  return 'Dusk';
}

function sunHeight(minutes) {
  // 0 at dawn/dusk, 1 at midday — drives sky colour and sun position.
  const t = (minutes - DAY_START_MIN) / (DAY_END_MIN - DAY_START_MIN);
  return Math.sin(Math.max(0, Math.min(1, t)) * Math.PI);
}

function nextWeather(current, rng) {
  let i = Math.floor(rng() * WEATHERS.length);
  if (i === current) i = (i + 1 + Math.floor(rng() * 3)) % WEATHERS.length;
  return i;
}

function biteWaitSeconds(spot, weather, baitPower, rng) {
  const base = 3.2 + rng() * 4.5;
  return Math.max(1.1, base / (spot.bite * weather.bite * baitPower));
}
