// The last telling. The two of them stay on their bench; everything else gets smaller.
//
// `s.z` is the size of the fish as log10(metres). Each thing sits still at its "home" until the
// fish outgrows it (zs), then shrinks towards the bench by one tenth for every tenfold.

import { TAU, clamp, lerp, mix, rng, smooth } from './util.js';
import { arc, rect, spline } from './crayon.js';
import { fish, growth } from './art.js';
import { drawBench, smoke } from './night.js';
import { fishY } from './tale.js';
import { people, shout } from './scenes.js';

export const Z_END = 27;
const NIGHT = '#1a2448', CREAM = '#f3ead6';

const shrink = (zs, z) => (z > zs ? 10 ** (zs - z) : 1);

/** The layout of the bench once the ground has started to curve away. */
export function drift(L, z) {
  const a = smooth(5.5, 7.8, z), b = smooth(25.2, 26.9, z), t = L.tall;
  const k = lerp(lerp(1, t ? .64 : .56, a), t ? .36 : .38, b);
  const ground = lerp(lerp(L.ground, L.H * (t ? .735 : .69), a), L.H * (t ? .6 : .65), b);
  const cs = L.cs * k, bench = ground - 44 * cs, headTop = bench - 84 * cs;
  return { ...L, k, cs, ground, bench, headTop, gx: L.cx + (L.gx - L.cx) * k, kx: L.cx + (L.kx - L.cx) * k };
}

/** How long the fish is on screen when Grandpa's arms are as wide as they go. */
export const widest = (L, l) => Math.min(L.tw * .95, (l.headTop - L.top) * (L.tall ? 9 : 1.7));

// ───────────────────────────────────────────── things that get left behind

const field = (seed, n, z0, z1, far) => {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const out = r() < far, a = r() * TAU, d = 1 + r() * 2.2;
    return { x: out ? Math.cos(a) * d : r() * 2 - 1, y: out ? Math.sin(a) * d : r() * 2 - 1, zs: lerp(z0, z1, r()), v: r(), w: r() };
  });
};
const STARS = field(3, 330, 15.6, 19.4, .5), GALAXIES = field(8, 120, 21.8, 25.6, .55), DUST = field(12, 260, 25, 26.7, .35);
const PLANETS = [
  { zs: 10.7, x: -1.25, y: -.25, r: 17, c: '#e0794a', u: '#93432c' },
  { zs: 11.5, x: 1.2, y: -.62, r: 44, c: '#e2b98a', u: '#a06f48', bands: 1 },
  { zs: 11.9, x: -1.1, y: -.9, r: 34, c: '#efd596', u: '#b08a4a', ring: 1 },
  { zs: 12.3, x: 1.15, y: .05, r: 24, c: '#7fb4ea', u: '#3d6aa8' },
];

// [longitude, latitude], tipped over so that the islands lie along the horizon
const ISLES = [
  [[140, 41.5], [141, 41.9], [143.2, 42], [145.5, 43.3], [144.3, 44], [142, 45.5], [141.7, 43.3], [140.4, 43.2], [139.8, 42.3]],
  [[130.9, 34], [132.5, 35.4], [135.5, 35.7], [136.7, 37.3], [137.3, 36.8], [138.8, 37.8], [139.8, 39.5], [140, 40.6], [141.3, 41.4], [142, 39.6], [141, 38.2], [140.8, 36.5], [140.8, 35.7], [139.8, 35], [138.8, 34.7], [137, 34.6], [135.8, 33.5], [135.1, 34.5], [133, 34.3]],
  [[132.1, 33.4], [133, 34.2], [134.6, 34.2], [134.2, 33.4], [133, 32.8]],
  [[129.8, 33.1], [130.9, 33.9], [131.8, 33.3], [131.4, 31.5], [130.7, 31.1], [130.2, 32]],
].map(pts => pts.map(([lon, lat]) => {
  const x = (lon - 137.6) * .8, y = 36.4 - lat, c = Math.cos(.62), n = Math.sin(.62);
  return [x * c - y * n, x * n + y * c];
}));
const TOP = Math.min(...ISLES.flat().map(q => q[1])) - .4;

function space(p, L, F, z, t) {
  const { W, H } = L, hw = W / 2, hh = H / 2, at = (o, f) => [F[0] + (L.cx + o.x * hw - F[0]) * f, F[1] + (hh + o.y * hh - F[1]) * f];
  const seen = ([x, y], m) => x > -m && x < W + m && y > -m && y < H + m;
  if (z > 24.4) {
    p.id('dust');
    const a = smooth(24.4, 25.6, z);
    for (const o of DUST) { const q = at(o, shrink(o.zs, z)); if (seen(q, 4)) p.dot(q[0], q[1], 1 + o.v * 1.5, ['#c8b6ff', '#ffd9ec', '#bfe3ff'][(o.w * 3) | 0], a * (.5 + o.w * .5)); }
  }
  if (z > 19.2) {
    p.id('galaxies');
    const a = smooth(19.2, 21.4, z);
    for (const o of GALAXIES) {
      const f = shrink(o.zs, z), q = at(o, f), r = (9 + o.v ** 2 * 24) * f ** .3; if (!seen(q, 34)) continue;
      const c = ['#ffd9a8', '#c9b8ff', '#9fd8ff', '#ffb9cf'][(o.w * 4) | 0], th = o.w * 9 + t * .1, ca = Math.cos(th), sa = Math.sin(th);
      for (const s of [1, -1]) {
        const pts = []; for (let i = 0; i <= 6; i++) { const b = i * .5, d = r * (i + .8) / 7, x = Math.cos(b) * d * s, y = Math.sin(b) * d * s * .5; pts.push([q[0] + x * ca - y * sa, q[1] + x * sa + y * ca]); }
        p.line(pts, c, 1.5 + r * .09, { a: a * .85, j: .3 });
      }
      p.dot(q[0], q[1], r * .2 + .8, '#fff7e0', a);
    }
  }
  if (z > 18.6 && z < 23.4) { // our own spiral
    const f = shrink(20.3, z), a = smooth(18.6, 20.1, z) * (1 - smooth(22.7, 23.4, z)), R = Math.max(W, H) * 1.5 * f, ca = Math.cos(-.35), sa = Math.sin(-.35);
    p.id('milky');
    const spin = (q, arm) => { const b = arm * TAU / 4 + q * 4.6 + t * .05, d = R * q, x = Math.cos(b) * d, y = Math.sin(b) * d * .46; return [F[0] + x * ca - y * sa, F[1] + x * sa + y * ca]; };
    const old = p.alpha; p.alpha = old * a;
    for (let arm = 0; arm < 4; arm++) for (let i = 1; i < 15; i++) { // arms, fading outwards
      const q = i / 15, A = spin(q, arm), B = spin(q + .5 / 15, arm), C = spin(q + 1 / 15, arm); if (!seen(A, 60) && !seen(C, 60)) continue;
      p.line([A, B, C], ['#8f86d8', '#c9a3d8'][arm % 2], clamp(R * .1 * (1.15 - q), 3, 40), { a: .5 * (1.1 - q), j: 2 });
    }
    p.fill(arc(F[0], F[1], R * .11, R * .06, 0, TAU, 18), '#ffe7b8', { gap: 3.4, w: 3.4, a: .6 });
    p.alpha = old;
    for (let arm = 0; arm < 4; arm++) for (let i = 2; i < 42; i++) {
      const q = i / 42, b = arm * TAU / 4 + q * 4.6 + t * .05, d = R * q, x = Math.cos(b) * d, y = Math.sin(b) * d * .46, X = F[0] + x * ca - y * sa, Y = F[1] + x * sa + y * ca;
      if (seen([X, Y], 6)) p.dot(X, Y, clamp(R * .012 * (1.3 - q), 1, 4.6), ['#ffe7b8', '#bfcaff', '#ffc9dd'][(i + arm) % 3], a * (1.05 - q * .6));
    }
  }
  if (z > 7.2 && z < 23) {
    p.id('stars');
    const a = smooth(7.2, 9.2, z) * (1 - smooth(21, 23, z));
    for (const o of STARS) {
      const f = shrink(o.zs, z), q = at(o, f); if (!seen(q, 5)) continue;
      const r = (1 + o.v ** 2 * 2.3) * f ** .16;
      if (o.v > .92) { const s = 3.4 * r; p.line([[q[0] - s, q[1]], [q[0] + s, q[1]]], '#fff3c4', 1.3, { a, j: .3 }); p.line([[q[0], q[1] - s], [q[0], q[1] + s]], '#fff3c4', 1.3, { a, j: .3 }); }
      else p.dot(q[0], q[1], r, o.w > .6 ? '#ffeebb' : o.w > .2 ? '#dfe7ff' : '#ffcdb0', a * (.6 + o.w * .4));
    }
  }
  if (z > 10 && z < 14.5) { // the Sun and the rest of the family
    const f = shrink(11.05, z), x = F[0] + (L.cx - W * 1.15 - F[0]) * f, y = F[1] + (H * .02 - F[1]) * f, r = Math.max(7, 88 * f ** .55), a = 1 - smooth(13.6, 14.5, z);
    if (seen([x, y], r * 2)) {
      p.id('thesun');
      const g = p.ctx.createRadialGradient(x, y, r * .6, x, y, r * 3); g.addColorStop(0, `rgba(255,214,120,${.34 * a})`); g.addColorStop(1, 'rgba(255,190,90,0)');
      p.ctx.fillStyle = g; p.ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
      p.fill(arc(x, y, r, r, 0, TAU, 22), '#ffb84d', { under: '#e8792f', gap: 3.6, w: 4, a });
      for (let i = 0; i < 12; i++) { const b = i / 12 * TAU + t * .15; p.line([[x + Math.cos(b) * r * 1.25, y + Math.sin(b) * r * 1.25], [x + Math.cos(b) * r * 1.6, y + Math.sin(b) * r * 1.6]], '#ffcf6b', 2.4, { a }); }
    }
    for (const o of PLANETS) {
      const k = shrink(o.zs, z), q = at(o, k), R = Math.max(2.6, o.r * k ** .5); if (!seen(q, R * 2)) continue;
      p.id('planet' + o.r);
      if (o.ring) p.line(arc(q[0], q[1], R * 1.9, R * .55, 0, TAU, 20).map(([X, Y]) => [X, Y + (X - q[0]) * -.25]), '#fff0c4', Math.max(1.2, R * .13), { a });
      p.fill(arc(q[0], q[1], R, R, 0, TAU, 18), o.c, { under: o.u, gap: 2.8, w: 3.2, a });
      if (o.bands && R > 9) for (const d of [-.35, .05, .4]) p.line([[q[0] - R * .85, q[1] + R * d], [q[0] + R * .85, q[1] + R * d]], '#b57d52', R * .13, { a: .8 });
      if (o.ring) p.line(arc(q[0], q[1], R * 1.9, R * .55, .1, Math.PI - .1, 12).map(([X, Y]) => [X, Y + (X - q[0]) * -.25]), '#fff0c4', Math.max(1.2, R * .13), { a });
    }
  }
  if (z < 11) { // the Moon, which has been up there all along
    const f = shrink(8.35, z), u = Math.min(1.45, Math.min(W, H) / 400), home = [W * (L.tall ? .84 : .86), L.tall ? H * .155 : H * .17];
    const x = F[0] + (home[0] - F[0]) * f, y = F[1] + (home[1] - F[1]) * f, r = Math.max(3, (25 * u + 4) * f ** .45), a = 1 - smooth(10.2, 11, z);
    const g = p.ctx.createRadialGradient(x, y, r * .6, x, y, r * 4); g.addColorStop(0, `rgba(255,240,190,${.2 * a})`); g.addColorStop(1, 'rgba(255,240,190,0)');
    p.ctx.fillStyle = g; p.ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
    p.id('themoon'); p.fill(arc(x, y, r, r, 0, TAU, 22), '#ffeeb0', { under: '#d9bf78', gap: 3.2, w: 3.6, ang: -.5, a });
    if (r > 12) { p.dot(x + r * .3, y - r * .2, r * .14, '#e8cf8a', .7); p.dot(x - r * .1, y + r * .35, r * .2, '#e8cf8a', .6); }
  }
}

// ───────────────────────────────────────────── the ground, and then the globe

function land(p, L, l, z, len) {
  const { W, H, cx } = L, g0 = l.ground - 7 * l.cs, R = Math.max(86 * l.cs, len / 2 * 10 ** (7.1 - z));
  const drop = x => (Math.abs(x) < R ? R - Math.sqrt(R * R - x * x) : R);
  const u = Math.min(W, H) / 400;

  // ranges behind the garden: near hills, far hills, mountains
  const range = (zs, lift, amp, k, hs, c, under, from = -9, sharp = 0) => {
    const f = shrink(zs, z), a = smooth(from, from + .7, z) * (1 - smooth(zs + 1.5, zs + 2, z));
    if (a <= 0) return;
    const half = W * 1.7, pts = [];
    for (let i = 0; i <= 40; i++) {
      const q = i / 40 * 2 - 1, x = q * half * f, n = sharp ? Math.abs((i * k + hs) % 2 - 1) : .5 + .5 * Math.sin(i * k + hs), h = (lift + amp * n + amp * .35 * Math.sin(i * k * 2.3 + hs * 2)) * f * (1 - q ** 6);
      pts.push([cx + x, g0 + drop(x) - h]);
    }
    pts.push([cx + half * f, g0 + drop(half * f) + 14], [cx - half * f, g0 + drop(half * f) + 14]);
    p.id('range' + zs); p.fill(pts.map(([x, y]) => [clamp(x, -30, W + 30), y]), c, { under, gap: clamp(5.5 * u + 2, 3, 8) * clamp(f * 1.4, .5, 1), w: clamp(6 * u + 2, 3.4, 9) * clamp(f * 1.4, .5, 1), ang: .12, a: .8 * a, vary: .06 });
  };
  const thing = (zs, X, from, draw) => {
    const f = shrink(zs, z), x = X * W * f, a = smooth(from, from + .4, z) * (1 - smooth(zs + 1.1, zs + 1.5, z));
    if (a <= 0 || Math.abs(x) > W * .75) return;
    const old = p.alpha; p.alpha = old * a;
    p.id('thing' + zs + X); p.ctx.save(); p.ctx.translate(cx + x, g0 + drop(x) + 3); p.ctx.scale(f, f); draw(); p.ctx.restore(); p.alpha = old;
  };
  thing(4.25, .92, 3, () => { // the mountain
    const h = 185 * u;
    p.fill([[-h * 1.5, 0], [-h * .7, -h * .42], [-h * .2, -h], [h * .2, -h], [h * .7, -h * .42], [h * 1.5, 0]], '#4a6ab0', { under: '#2a3f78', gap: 5, w: 5.6, ang: .3 });
    p.fill([[-h * .37, -h * .77], [-h * .2, -h], [h * .2, -h], [h * .37, -h * .77], [h * .2, -h * .7], [h * .06, -h * .8], [-h * .08, -h * .68], [-h * .24, -h * .8]], '#f4f7ff', { under: '#bcc8ea', gap: 3, w: 3.4 });
  });
  range(3.75, 40 * u, 150 * u, .47, 1.1, '#3a4f8c', '#233363', 2.7, 1);
  range(3.05, 40 * u + 24, 52 * u + 10, .62, 1.3, '#2b3f6f', '#1b2a52');
  range(2.6, 12 * u + 14, 34 * u + 6, .9, 4.1, '#24425a', '#152a41');
  const house = (s, lit) => () => {
    p.fill([[-15 * s, 0], [15 * s, 0], [15 * s, -11 * s], [-15 * s, -11 * s]], '#33394f', { under: '#1d2338', gap: 3, w: 3 });
    p.fill([[-20 * s, -10 * s], [20 * s, -10 * s], [11 * s, -21 * s], [-11 * s, -21 * s]], '#4b4f69', { under: '#262b42', gap: 3, w: 3 });
    if (lit) p.fill(rect(-6 * s, -8.4 * s, 9 * s, 6 * s), '#ffcb5e', { under: '#c98d32', gap: 2, w: 2.2 });
  };
  thing(1.7, -.95, 1.2, house(2.4 * u, 1)); thing(1.85, 1.15, 1.2, house(2.2 * u, 0)); thing(2, -1.9, 1.3, house(2.4 * u, 1));
  thing(1.9, .86, 1.3, () => { // the school
    const s = 3 * u;
    p.fill(rect(-34 * s, -20 * s, 68 * s, 20 * s), '#c9cde0', { under: '#767d9c', gap: 4, w: 4.6 });
    p.fill(rect(-8 * s, -31 * s, 16 * s, 12 * s), '#c9cde0', { under: '#767d9c', gap: 4, w: 4.6 }); p.dot(0, -25 * s, 3.4 * s, '#fff6d8');
    for (const y of [-15, -7]) for (let i = 0; i < 7; i++) if (i !== 3 || y < -10) p.solid(rect((-30 + i * 9) * s, y * s, 6 * s, 4.4 * s), '#3b4468');
  });

  // the ground itself
  const grass = smooth(5.3, 6.3, z), base = mix('#2f5a48', '#3f7fc0', grass), under = mix('#16302c', '#234f86', grass);
  p.id('globe');
  let poly;
  if (R > H * .9) {
    const am = Math.asin(Math.min(1, (W * .56 + 30) / R)), pts = arc(cx, g0 + R, R, R, -Math.PI / 2 - am, -Math.PI / 2 + am, 28);
    poly = [...pts, [W + 40, Math.max(H + 20, pts[28][1])], [-40, Math.max(H + 20, pts[0][1])]];
  } else poly = arc(cx, g0 + R, R, R, 0, TAU, 44);
  p.fill(poly, base, { under, gap: 5, w: 6, ang: .06, a: .85, j: 3, vary: .08 });
  if (z < 6) p.fill(poly, '#3c7053', { gap: 13, w: 5, ang: -.2, a: .5 * (1 - grass), j: 9, vary: .1 });
  if (z < 4.6) {
    const r = rng(5), f = shrink(1.9, z), a = 1 - smooth(3, 4.6, z);
    for (let i = 0; i < 26; i++) {
      const x = L.cx + (r() * 2 - 1) * W * .5 * f ** .4, y = g0 + r() ** 1.6 * (H - g0) * .9 + 3, h = (5 + r() * 9) * Math.min(1.5, L.cs * .7) * f ** .4;
      for (const k of [-1, 0, 1]) p.line([[x + k * 2, y], [x + k * h * .38, y - h * (1 - Math.abs(k) * .25)]], '#5b9668', 1.7, { a: .85 * a, j: .5 });
    }
  }
  if (z > 3.7 && z < 6.2) { // towns after dark
    const r = rng(21), f = shrink(4.5, z), a = smooth(3.7, 4.4, z) * (1 - smooth(5.6, 6.2, z));
    for (let i = 0; i < 70; i++) { const x = (r() * 2 - 1) * W * 1.8 * f, y = 12 + r() * (H - g0) * .9 * f ** .5; if (Math.abs(x) < W * .55) p.dot(cx + x, g0 + drop(x) + y, .9 + r() * 1.3, r() > .3 ? '#ffd479' : '#fff2c8', a); }
  }
  if (z > 5.3) { // coastlines
    const a = smooth(5.3, 6, z), C = [cx, g0 + R], old = p.alpha, gap = clamp(R * .035, 2.6, 5);
    const patch = (pts, c, un) => {
      const q = spline(pts.map(([U, V]) => { const d = Math.hypot(U, V), k = Math.min(1, .985 / d); return [C[0] + U * k * R, C[1] + V * k * R]; }), true, 4);
      if (q.every(([x, y]) => x < -20 || x > W + 20 || y > H + 20)) return;
      p.fill(q.map(([x, y]) => [clamp(x, -60, W + 60), Math.min(y, H + 60)]), c, { under: un, gap, w: gap * 1.2, ang: .5 });
    };
    p.alpha = old * a; p.id('coast');
    const sc = Math.max(R * .021, 25 * len / 370 * 10 ** (6.2 - z)), D = Math.min(H - g0, R * .75) * .96;
    for (const isle of ISLES) { // home, seen from further and further away
      const q = spline(isle, true, 3).map(([X, Y]) => [cx + X * sc, g0 + drop(X * sc) + 1 + D * (1 - Math.exp(-(Y - TOP) * sc * .66 / D))]);
      if (q.some(([x]) => x > -20 && x < W + 20)) p.fill(q.map(([x, y]) => [clamp(x, -60, W + 60), Math.min(y, H + 60)]), '#69ad66', { under: '#3f7d4c', gap, w: gap * 1.2, ang: .5 });
    }
    if (R < W * 5) {
      patch([[-.95, -.3], [-.66, -.74], [-.36, -.9], [-.3, -.72], [-.42, -.5], [-.28, -.3], [-.4, .02], [-.62, .1], [-.8, .34], [-.93, .2]], '#7db66a', '#4b8550');
      patch([[.45, -.86], [.72, -.64], [.92, -.36], [.88, -.1], [.7, -.24], [.62, -.5], [.44, -.62]], '#7db66a', '#4b8550');
      patch([[.1, .12], [.36, .02], [.5, .2], [.4, .42], [.16, .44], [.04, .28]], '#c7b06a', '#8f7a3f');
      patch([[-.5, .86], [0, .8], [.5, .85], [.3, .96], [-.3, .96]], '#f3f7ff', '#b9c9e4');
      p.line(spline([[-.7, -.12], [-.4, -.2], [-.1, -.1], [.2, -.18]].map(([U, V]) => [C[0] + U * R, C[1] + V * R]), false, 5), '#ffffff', clamp(R * .035, 1.5, 6), { a: .75 });
      p.line(spline([[0, .62], [.3, .55], [.6, .6]].map(([U, V]) => [C[0] + U * R, C[1] + V * R]), false, 5), '#ffffff', clamp(R * .03, 1.4, 6), { a: .7 });
    }
    p.alpha = old;
  }
  return [cx, R > H ? g0 + 40 : lerp(g0 + 40, g0 + R, smooth(6.6, 7.6, z))];
}

/** The fish, once it has turned back into sky. */
export function constellation(p, x, y, w, a, t) {
  if (a <= 0) return;
  const pts = [[-.5, 0], [-.36, -.1], [-.12, -.15], [.16, -.07], [.47, -.24], [.4, 0], [.47, .24], [.16, .07], [-.12, .14], [-.36, .1]].map(([u, v]) => [x + u * w, y + v * w]);
  p.id('constel');
  p.line(pts, '#cfdcff', 1.5, { a: a * .7, j: .3, closed: true });
  pts.concat([[x - w * .37, y - w * .03]]).forEach(([X, Y], i) => { const r = (2.2 + (i % 3) * .7) * (1 + .18 * Math.sin(t * 2 + i * 1.7)); p.dot(X, Y, r, '#fff6d2', a); });
}

// ───────────────────────────────────────────── all of it

export function cosmos(p, L, s, t, look) {
  const z = s.z, l = drift(L, z), full = widest(L, l), len = Math.max(0, full * (s.len ?? 0));
  if (s.free) { look.bg = 1 - smooth(7.1, 9.2, z); look.paper = mix(NIGHT, '#120c28', smooth(8, 17, z)); look.vig = lerp(.45, .1, smooth(25.6, 26.6, z)); }
  const g0 = l.ground - 7 * l.cs, R = Math.max(86 * l.cs, full / 2 * 10 ** (7.1 - z));
  const F = [L.cx, lerp(g0, g0 + Math.min(R, L.H), smooth(6.4, 7.6, z))];
  space(p, L, F, z, t);
  constellation(p, L.cx, L.top + (L.headTop - L.top) * .4, L.tw * .62, s.sky || 0, t);
  if (z > 25.9) { // the edge of everything, with plain paper behind it
    const r = Math.min(L.W * .42, L.H * (L.tall ? .37 : .305)) * 10 ** (Z_END - z), cy = l.ground - (L.tall ? .02 : .03) * L.H, { ctx } = p;
    if (r < Math.hypot(L.W, L.H)) {
      ctx.fillStyle = CREAM; ctx.globalAlpha = p.alpha; ctx.beginPath(); ctx.rect(-5, -5, L.W + 10, L.H + 10); ctx.arc(L.cx, cy, r, 0, TAU, true); ctx.fill('evenodd'); ctx.globalAlpha = 1;
      p.id('edge'); p.line(arc(L.cx, cy, r, r, 0, TAU, 60), '#0f0a24', 4, { closed: true, j: 1.4 });
    }
  }
  land(p, L, l, z, full);
  drawBench(p, l, { year: 5 });
  if (z < 3) { const old = p.alpha; p.alpha = old * (1 - smooth(1.8, 3, z)); smoke(p, l, t); p.alpha = old; }
  const y = fishY(l, len), a = s.fishA ?? 1;
  let hands = null;
  if (s.arm > 0) {
    const loc = x => [(x - l.gx) / l.cs, (y + 6 - l.bench) / l.cs], A = loc(L.cx - len / 2), B = loc(L.cx + len / 2), k = s.arm;
    hands = [[lerp(-15, A[0], k), lerp(-1, A[1], k)], [lerp(15, B[0], k), lerp(-1, B[1], k)]];
  }
  if (len > 2 && a > 0) {
    const old = p.alpha; p.alpha = old * a;
    fish(p, L.cx, y, len, { g: growth(z > s.z0 + .001 ? 10 ** z : 10 ** s.z0 * Math.max(.05, s.len)), t, tail: .1 * smooth(8, 20, z), name: 'last' });
    p.alpha = old;
  }
  people(p, l, { ...s, year: 5, book: false }, t, { hands });
  shout(p, L, s.shout);
}
