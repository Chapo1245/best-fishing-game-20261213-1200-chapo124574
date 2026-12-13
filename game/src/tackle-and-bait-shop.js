// Five rods and six baits. Rods change cast reach, reel speed and how much
// tension the line survives; baits change which species come looking.
'use strict';

const RODS = [
  { name: 'Bamboo Cane',    price: 0,    cast: 0.75, reel: 0.8,  tension: 0.8,  note: 'Grandad’s old cane' },
  { name: 'Willow Flex',    price: 120,  cast: 0.9,  reel: 0.95, tension: 0.95, note: 'Bends, never breaks' },
  { name: 'Carbon Dart',    price: 320,  cast: 1.05, reel: 1.1,  tension: 1.1,  note: 'Casts to the channel' },
  { name: 'Stormglass Pro', price: 750,  cast: 1.2,  reel: 1.28, tension: 1.3,  note: 'Built for leaping fish' },
  { name: 'Lantern Master', price: 1600, cast: 1.4,  reel: 1.5,  tension: 1.55, note: 'The pier legend’s rod' },
];

const BAITS = [
  { name: 'Garden Worm',  tag: 'worm',   price: 4,  pack: 10, power: 1.0,  note: 'Perch, catfish, sturgeon' },
  { name: 'Bread Crumb',  tag: 'crumb',  price: 3,  pack: 10, power: 0.95, note: 'Minnows, bream, sardines' },
  { name: 'Sweet Corn',   tag: 'corn',   price: 6,  pack: 10, power: 1.05, note: 'Carp, koi, Lantern King' },
  { name: 'River Grub',   tag: 'grub',   price: 8,  pack: 10, power: 1.15, note: 'Pike, bass, arowana' },
  { name: 'Dawn Fly',     tag: 'fly',    price: 12, pack: 10, power: 1.2,  note: 'Trout, salmon, tetra' },
  { name: 'Moon Shrimp',  tag: 'shrimp', price: 16, pack: 10, power: 1.35, note: 'Snapper, marlin, legends' },
];

function rodByIndex(i) { return RODS[Math.max(0, Math.min(RODS.length - 1, i))]; }
function baitByIndex(i) { return BAITS[Math.max(0, Math.min(BAITS.length - 1, i))]; }

function shopSellAll(state) {
  const value = state.log.reduce((sum, c) => sum + (c.sold ? 0 : c.value), 0);
  if (value <= 0) return 0;
  state.log.forEach((c) => { c.sold = true; });
  state.coins += value;
  state.daySoldValue += value;
  return value;
}

function shopBuyRod(state, index) {
  const rod = rodByIndex(index);
  if (state.ownedRods.includes(index)) { state.rod = index; return 'Equipped ' + rod.name; }
  if (state.coins < rod.price) return 'Need ' + rod.price + ' coins for ' + rod.name;
  state.coins -= rod.price;
  state.ownedRods.push(index);
  state.rod = index;
  return 'Bought & equipped ' + rod.name + '!';
}

function shopBuyBait(state, index) {
  const bait = baitByIndex(index);
  if (state.coins < bait.price) return 'Need ' + bait.price + ' coins for ' + bait.name;
  state.coins -= bait.price;
  state.baitCounts[index] += bait.pack;
  state.bait = index;
  return '+' + bait.pack + ' ' + bait.name + ' (now ' + state.baitCounts[index] + ')';
}

function unsoldValue(state) {
  return state.log.reduce((sum, c) => sum + (c.sold ? 0 : c.value), 0);
}
