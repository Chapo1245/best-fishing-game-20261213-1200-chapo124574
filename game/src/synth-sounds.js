// All sound is synthesised live with WebAudio — no audio files, no network.
'use strict';

let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freqFrom, freqTo, seconds, type, gainPeak, delay) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freqFrom, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak || 0.12, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.05);
}

function noiseBurst(seconds, filterFreq, gainPeak) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.value = gainPeak || 0.1;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start();
}

function soundCast() { noiseBurst(0.35, 900, 0.06); }
function soundPlop() { tone(420, 140, 0.18, 'sine', 0.14); noiseBurst(0.12, 600, 0.05); }
function soundBite() { tone(880, 1320, 0.14, 'triangle', 0.16); tone(1320, 1760, 0.16, 'triangle', 0.14, 0.1); }
function soundHook() { tone(300, 700, 0.16, 'square', 0.05); }
function soundReelClick() { noiseBurst(0.03, 2400, 0.025); }
function soundSplash(big) { noiseBurst(big ? 0.5 : 0.25, 500, big ? 0.16 : 0.08); }
function soundCatch(tier) {
  const base = 523 + tier * 80;
  [0, 4, 7, 12].forEach((step, i) => tone(base * Math.pow(2, step / 12), base * Math.pow(2, step / 12), 0.22, 'triangle', 0.13, i * 0.09));
}
function soundSnap() { tone(900, 120, 0.25, 'sawtooth', 0.1); noiseBurst(0.15, 1800, 0.08); }
function soundCoin() { tone(1568, 2093, 0.12, 'square', 0.045); }
function soundQuest() { [659, 784, 988].forEach((f, i) => tone(f, f, 0.2, 'triangle', 0.12, i * 0.1)); }
