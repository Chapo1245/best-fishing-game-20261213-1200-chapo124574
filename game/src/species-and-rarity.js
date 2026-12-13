// Lanternlight Angler — the 24 fish species, their rarity, weight, price and fight.
// Every species prefers certain spots, depths, baits and hours, so reading the
// water (spot + clock + weather + bait) is how you hunt the rare ones.
'use strict';

const RARITY_TIERS = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
const RARITY_COLORS = ['#b8c7d9', '#7fe0a8', '#5ec8ff', '#c792ff', '#ffd24a'];

// name, tier(0-4), minKg, maxKg, coinsPerKg, depth(0 shallow,1 mid,2 deep),
// spots it loves, bait tags it loves, best hours [from,to], body colour, belly, pattern, fight
const SPECIES = [
  ['Silver Minnow',    0, 0.05, 0.3,  18, 0, [0,1],   ['worm','crumb'],    [6,20], '#c9d6e2', '#eef4f8', 'plain',   0.25],
  ['Pond Perch',       0, 0.2,  0.9,  26, 1, [0,1,2], ['worm','grub'],     [7,18], '#8fae5a', '#e6e2b8', 'stripes', 0.4],
  ['Mudskip Goby',     0, 0.1,  0.5,  22, 0, [1,3],   ['worm'],            [6,12], '#9a7b55', '#d8c39a', 'spots',   0.3],
  ['Reed Dace',        0, 0.15, 0.6,  24, 0, [1],     ['crumb','fly'],     [8,17], '#b5c48a', '#f0eed2', 'plain',   0.35],
  ['Dockside Bream',   0, 0.4,  1.6,  30, 1, [0,5],   ['crumb','corn'],    [6,20], '#a8b8c8', '#e8eef2', 'stripes', 0.5],
  ['Canal Carp',       0, 0.8,  3.2,  34, 2, [2,4],   ['corn','worm'],     [6,20], '#b08a4a', '#e0c890', 'scales',  0.7],
  ['Sunset Roach',     1, 0.3,  1.1,  48, 0, [1,5],   ['fly','crumb'],     [16,20],'#d98a5a', '#f6ddba', 'plain',   0.5],
  ['Mist Trout',       1, 0.5,  2.2,  62, 1, [3,2],   ['fly','grub'],      [6,10], '#7a9a8a', '#dfe8d8', 'spots',   0.8],
  ['Jetty Mackerel',   1, 0.4,  1.8,  58, 1, [2,5],   ['shrimp','grub'],   [9,17], '#4a7a9a', '#dceef2', 'stripes', 0.85],
  ['Lantern Sardine',  1, 0.1,  0.4,  55, 0, [5],     ['crumb','shrimp'],  [17,20],'#e8c85a', '#fdf0c0', 'plain',   0.45],
  ['Channel Catfish',  1, 1.2,  5.5,  52, 2, [4,3],   ['worm','shrimp'],   [17,20],'#5a6a7a', '#b8c4cc', 'plain',   1.0],
  ['Willow Pike',      1, 0.9,  4.0,  66, 1, [0,1],   ['grub','shrimp'],   [7,15], '#5a7a3a', '#cfdcb0', 'spots',   1.05],
  ['Golden Koi',       2, 0.6,  2.8,  150, 1, [1,5],  ['corn','crumb'],    [10,16],'#f0a832', '#ffe9b0', 'spots',   0.9],
  ['Storm Bass',       2, 0.8,  3.6,  140, 1, [2,4],  ['shrimp','grub'],   [6,20], '#3a6a8a', '#cfe4ea', 'stripes', 1.2],
  ['Moonlit Eel',      2, 0.7,  3.0,  135, 2, [3,4],  ['worm','shrimp'],   [18,20],'#6a5a9a', '#c9bfe0', 'plain',   1.15],
  ['Copper Snapper',   2, 0.9,  4.2,  160, 2, [5,2],  ['shrimp'],          [8,18], '#c96a4a', '#f2d2ba', 'scales',  1.25],
  ['Glass Tetra',      2, 0.05, 0.2,  210, 0, [3],    ['fly'],             [6,9],  '#aee6f2', '#ffffff', 'plain',   0.3],
  ['Ember Salmon',     3, 1.5,  6.5,  280, 1, [3,4],  ['fly','shrimp'],    [6,11], '#d95a3a', '#f6cfae', 'spots',   1.5],
  ['Abyssal Grouper',  3, 2.5,  9.0,  260, 2, [4],    ['shrimp','worm'],   [6,20], '#4a4a6e', '#9a9abe', 'spots',   1.6],
  ['Rainbow Arowana',  3, 1.0,  4.5,  340, 0, [1,3],  ['grub','fly'],      [9,15], '#7ad0c2', '#fdf3c9', 'scales',  1.4],
  ['Thunder Marlin',   3, 3.0, 12.0,  320, 2, [4,5],  ['shrimp'],          [11,18],'#2a5a9a', '#cfe8f6', 'stripes', 1.8],
  ['Starfall Sturgeon',4, 4.0, 16.0,  620, 2, [4],    ['worm','corn'],     [18,20],'#8a93b8', '#e6e9f6', 'scales',  2.0],
  ['Aurora Leviathan', 4, 6.0, 24.0,  800, 2, [3,4],  ['shrimp','fly'],    [6,8],  '#3ec9a7', '#d8fff2', 'stripes', 2.3],
  ['Lantern King',     4, 2.0,  8.0,  950, 1, [5],    ['corn','shrimp'],   [19,20],'#ffd24a', '#fff6d8', 'spots',   2.1],
];

function speciesByIndex(i) {
  const s = SPECIES[i];
  return {
    index: i, name: s[0], tier: s[1], rarity: RARITY_TIERS[s[1]],
    minKg: s[2], maxKg: s[3], coinsPerKg: s[4], depth: s[5],
    spots: s[6], baitTags: s[7], hours: s[8],
    body: s[9], belly: s[10], pattern: s[11], fight: s[12],
  };
}

function speciesWeightKg(sp, roll) {
  // Skew toward small fish; a roll near 1 is the trophy of the species.
  const t = Math.pow(roll, 1.7);
  return +(sp.minKg + (sp.maxKg - sp.minKg) * t).toFixed(2);
}

function speciesValueCoins(sp, kg) {
  const tierBonus = 1 + sp.tier * 0.35;
  return Math.max(2, Math.round(kg * sp.coinsPerKg * tierBonus));
}

function speciesBiteWeight(sp, spotIndex, baitTag, hour, depthBand, weather) {
  // How likely this species is to be the one that bites, given how you read the water.
  let w = [100, 42, 15, 5, 1.6][sp.tier];
  if (sp.spots.includes(spotIndex)) w *= 3.2; else w *= 0.25;
  if (sp.baitTags.includes(baitTag)) w *= 2.6;
  if (hour >= sp.hours[0] && hour <= sp.hours[1]) w *= 2.0; else w *= 0.35;
  if (depthBand === sp.depth) w *= 2.2; else if (Math.abs(depthBand - sp.depth) === 2) w *= 0.3;
  if (weather.rareBoost && sp.tier >= 2) w *= weather.rareBoost;
  if (weather.calmBoost && sp.tier <= 1) w *= weather.calmBoost;
  return w;
}

function pickBitingSpecies(spotIndex, baitTag, hour, depthBand, weather, rng) {
  let total = 0;
  const weights = SPECIES.map((_, i) => {
    const w = speciesBiteWeight(speciesByIndex(i), spotIndex, baitTag, hour, depthBand, weather);
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < weights.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return speciesByIndex(i);
  }
  return speciesByIndex(0);
}

function depthBandName(band) {
  return ['Shallow', 'Mid-water', 'Deep'][band] || 'Mid-water';
}
