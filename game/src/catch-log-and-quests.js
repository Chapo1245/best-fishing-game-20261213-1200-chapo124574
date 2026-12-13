// The catch log, three daily quests, achievements and the day's worth.
// The log is the score: every fish counted, weighed and priced.
'use strict';

const QUEST_DEFS = [
  { id: 'five',   name: 'Catch 5 fish',        target: 5,   reward: 60,  measure: (s) => s.log.length },
  { id: 'rare',   name: 'Land a Rare+ fish',   target: 1,   reward: 120, measure: (s) => s.log.filter((c) => c.tier >= 2).length },
  { id: 'worth',  name: 'Day worth 400 coins', target: 400, reward: 150, measure: (s) => s.daySoldValue + unsoldValue(s) },
  { id: 'heavy',  name: 'One fish over 3 kg',  target: 1,   reward: 100, measure: (s) => s.log.filter((c) => c.kg > 3).length },
  { id: 'spots',  name: 'Fish 3 different spots', target: 3, reward: 80, measure: (s) => new Set(s.log.map((c) => c.spot)).size },
];

function pickDailyQuests(rng) {
  const pool = QUEST_DEFS.slice();
  const picked = [];
  while (picked.length < 3 && pool.length) {
    picked.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  }
  return picked.map((q) => ({ def: q, done: false }));
}

function recordCatch(state, sp, kg, spotName, clockText) {
  const entry = {
    name: sp.name, tier: sp.tier, rarity: sp.rarity, kg,
    value: speciesValueCoins(sp, kg), spot: spotName, time: clockText, sold: false,
  };
  state.log.unshift(entry);
  state.totalKg = +(state.totalKg + kg).toFixed(2);
  if (kg > state.biggestKg) { state.biggestKg = kg; state.biggestName = sp.name; }
  return entry;
}

function checkQuests(state) {
  const finished = [];
  for (const q of state.quests) {
    if (!q.done && q.def.measure(state) >= q.def.target) {
      q.done = true;
      state.coins += q.def.reward;
      finished.push(q.def);
    }
  }
  return finished;
}

function questProgressText(state, quest) {
  const now = Math.min(quest.def.target, quest.def.measure(state));
  return now + '/' + quest.def.target;
}

function dayWorthCoins(state) {
  return state.daySoldValue + unsoldValue(state);
}

function loadRecords() {
  try {
    const raw = localStorage.getItem('lanternlight-angler-records');
    if (raw) return JSON.parse(raw);
  } catch (e) { /* private mode: records just do not persist */ }
  return { bestDayWorth: 0, biggestKg: 0, biggestName: '—', daysFished: 0 };
}

function saveRecords(state) {
  const rec = loadRecords();
  rec.bestDayWorth = Math.max(rec.bestDayWorth, dayWorthCoins(state));
  if (state.biggestKg > rec.biggestKg) { rec.biggestKg = state.biggestKg; rec.biggestName = state.biggestName; }
  rec.daysFished += 1;
  try { localStorage.setItem('lanternlight-angler-records', JSON.stringify(rec)); } catch (e) { /* ignore */ }
  return rec;
}
