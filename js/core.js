// The rules, with no drawing and no text in them. Tested by tests/core.test.js.
//
// L: length in metres.  H: height in metres.  T: seconds held (told as hours).  N: helpers.

import { clamp } from './util.js';

/** The fish, as it really was. */
export const TRUTH = .2;

/** What the child offers as a first guess when a new question comes up. */
export const GUESS = { H: 1, T: 1.5, N: 3 };

/**
 * Five summers. The listener gets older, so the largest believable stretch (theta) shrinks,
 * while the number of things to keep consistent grows. After a year away the details are
 * hazy, so the first telling of a summer may jump by a whole factor (gap).
 */
export const SUMMERS = [
  { age: 5, day: 2, nights: [['L'], ['L'], ['L'], ['L']], theta: { L: .42 }, gap: {} },
  { age: 7, day: 6, nights: [['L', 'H'], ['L', 'H'], ['H', 'L']], theta: { L: .36, H: .42 }, gap: { L: 3 } },
  { age: 9, day: 9, nights: [['L', 'H', 'T'], ['T', 'L', 'H'], ['H', 'T', 'L']], theta: { L: .32, H: .35, T: .5 }, gap: { L: 2.8, H: 2.8 } },
  { age: 12, day: 11, nights: [['L', 'H', 'T', 'N'], ['N', 'H', 'L', 'T'], ['L', 'N', 'H']], theta: { L: .27, H: .3, T: .42, N: .6 }, gap: { L: 2.5, H: 2.5, T: 2 } },
  { age: 15, day: 14, nights: [['L', 'H', 'T', 'N'], ['N', 'H', 'L']], theta: { L: .21, H: .23, T: .34, N: .5 }, gap: { L: 2.2, H: 2.2, T: 1.7, N: 2 } },
];

export const LIVES = 3;

/** Is this the first time this question is ever asked? */
export const isNew = (s, n, k) => k !== 'L' && n === 0 && !SUMMERS.slice(0, s).some(x => x.nights.flat().includes(k));

/** The believable range around what was said last time. */
export function range(k, prev, s, n) {
  const { theta, gap } = SUMMERS[s];
  const yearly = n === 0 && gap[k] && !isNew(s, n, k);
  const up = yearly ? gap[k] : 1 + theta[k];
  const down = yearly ? .5 : 1 - theta[k] * .55;
  if (k === 'N') {
    return { prev, hi: Math.max(prev + 1, Math.floor(prev * up + 1e-9)), lo: prev >= 6 ? prev - 1 : prev, yearly: !!yearly };
  }
  return { prev, hi: prev * up, lo: prev * down, yearly: !!yearly };
}

/**
 * Compare a telling with the last one.
 * verdict: over | under (caught) · same | ok | edge (believed)
 * c: how much of the believable stretch was used, 1 = right at the limit
 */
export function judge(k, now, r) {
  const c = r.hi > r.prev ? (now - r.prev) / (r.hi - r.prev) : 0;
  if (now > r.hi * (k === 'N' ? 1 : 1.0001)) return { verdict: 'over', c, kept: r.prev };
  if (now < r.lo * (k === 'N' ? 1 : .9999)) return { verdict: 'under', c, kept: r.prev };
  const verdict = c < .1 ? 'same' : c >= .8 ? 'edge' : 'ok';
  return { verdict, c, kept: now };
}

export const believed = v => v !== 'over' && v !== 'under';

/**
 * How much of the drawing area last night's value takes up at the start of a summer, chosen
 * so that even perfect play still fits on the screen.
 */
export function startFraction(k, s) {
  const { nights, theta, gap } = SUMMERS[s];
  const asks = nights.filter(q => q.includes(k)).length;
  const fresh = !gap[k];
  const most = (fresh ? 1 + theta[k] : gap[k]) * (1 + theta[k]) ** (asks - 1);
  return clamp(.88 / most, .13, .3);
}

/** Fresh story state. */
export const newGame = () => ({ v: 1, s: 0, val: { L: TRUTH }, log: [] });

/** Moon phase 0..1 for a night; it fattens as the holiday goes on. */
export const moonOn = (s, n) => .28 + n * .2 + (s % 2) * .06;

/** Seconds of play become hours of struggle. */
export const hours = sec => Math.max(.5, Math.round(sec * 2) / 2);

/** Round a length the way people say it out loud. */
export function sayMetres(m) {
  if (m < .995) return { n: Math.max(1, Math.round(m * 100)), u: 'cm' };
  if (m < 10) return { n: Math.round(m * 10) / 10, u: 'm' };
  if (m < 999.5) return { n: Math.round(m), u: 'm' };
  if (m < 1e4) return { n: Math.round(m / 100) / 10, u: 'km' };
  return { n: Math.round(m / 1000), u: 'km' };
}

// ───────────────────────────────────────────── sharing: four numbers in a URL

const enc = v => Math.round(Math.log(v * 100) * 100).toString(36);
const dec = t => { const v = Math.exp(parseInt(t, 36) / 100) / 100; return v > 0 && v < 1e9 ? v : null; };

export const packLegend = v => [enc(v.L), enc(v.H ?? GUESS.H), enc(v.T ?? GUESS.T), Math.round(v.N ?? GUESS.N).toString(36)].join('-');

export function unpackLegend(str) {
  const p = String(str || '').split('-');
  if (p.length !== 4 || !p.every(x => /^[0-9a-z]{1,6}$/.test(x))) return null;
  const v = { L: dec(p[0]), H: dec(p[1]), T: dec(p[2]), N: parseInt(p[3], 36) };
  return v.L && v.H && v.T && v.N > 0 && v.N < 1000 ? v : null;
}
