// The garden at night: where every telling happens.

import { TAU, clamp, lerp, mix, rng } from './util.js';
import { arc, spline, rect } from './crayon.js';

/** Where things go for a given window. `cs` is pixels per figure unit. */
export function layout(W, H) {
  const tall = W / H < .8;
  const cs = Math.max(.9, (tall ? Math.min(H * .22, W * .46) : Math.min(H * .31, W * .24)) / 100);
  const foot = tall ? clamp(H * .125, 84, 118) : clamp(H * .135, 58, 104);
  const ground = H - foot, bench = ground - 44 * cs;
  const cx = W / 2;
  const gx = tall ? W * .405 : cx - 14 * cs;
  const kx = tall ? Math.min(W - 46 * cs, gx + 71 * cs) : gx + 92 * cs;
  const headTop = bench - 84 * cs;
  const top = tall ? 86 : Math.max(44, H * .075);
  const tw = Math.min(W * .95, tall ? 620 : H * 1.02);      // 100% of a "length"
  const floor = headTop - 10 * cs;                          // waterline for "how high"
  const th = floor - top - 10;                              // 100% of a "height"
  return { W, H, tall, cs, ground, bench, cx, gx, kx, headTop, top, tw, floor, th, foot };
}

export function nightSky(p, L, { year = 0, moon = .5, seed = 1, horizon = L.ground, land = true, moonY = 0, glow = 0 } = {}) {
  const { W, H } = L, r = rng(seed * 31 + 7), u = Math.min(W, H) / 400;
  p.r = rng(seed);
  const all = rect(-20, -20, W + 40, horizon + 40);
  p.fill(all, '#26356a', { gap: 9 * u + 3, w: 12 * u + 3, ang: -.42, a: .5, j: 6, vary: .06 });
  p.fill(all, '#1f2d5e', { gap: 12 * u + 3, w: 12 * u + 3, ang: .3, a: .42, j: 6, vary: .05 });
  // milky way
  const band = [];
  for (let i = 0; i <= 8; i++) band.push([lerp(-.1, 1.1, i / 8) * W, H * (.46 - .4 * i / 8) + Math.sin(i * 1.7) * H * .02 - H * .05]);
  for (let i = 8; i >= 0; i--) band.push([lerp(-.1, 1.1, i / 8) * W, H * (.46 - .4 * i / 8) + Math.sin(i * 2.1) * H * .02 + H * .06]);
  p.fill(band, '#4a5c9e', { gap: 10 * u + 2, w: 9 * u + 2, ang: -.75, a: .33, j: 8, vary: .1 });
  p.fill(band, '#6a78b8', { gap: 17 * u + 2, w: 7 * u + 2, ang: -.5, a: .27, j: 14, vary: .1 });
  // stars
  const n = Math.round(clamp(W * H / 5200, 60, 260));
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * horizon * .92, b = r();
    if (b > .955) {
      const s = (3 + r() * 3) * Math.min(1.5, u);
      p.line([[x - s, y], [x + s, y]], '#fff3c4', 1.3, { j: .3 }); p.line([[x, y - s * 1.3], [x, y + s * 1.3]], '#fff3c4', 1.3, { j: .3 });
    } else p.dot(x, y, .7 + b * 1.25, b > .6 ? '#ffeebb' : '#cfdcff', .55 + b * .4);
  }
  // moon, waxing through the nights
  const mx = W * (L.tall ? .84 : .86), my = L.tall ? H * (moonY || .155) : H * .17, mr = 25 * Math.min(1.45, u) + 4;
  if (moon > 0 || glow) {
    const g = p.ctx.createRadialGradient(mx, my, mr * .6, mx, my, mr * 4.2);
    g.addColorStop(0, 'rgba(255,240,190,.5)'); g.addColorStop(1, 'rgba(255,240,190,0)');
    p.ctx.fillStyle = g; p.ctx.fillRect(mx - mr * 5, my - mr * 5, mr * 10, mr * 10);
  }
  if (moon > 0) {
    const m = clamp(moon), pts = arc(mx, my, mr, mr, -Math.PI / 2, Math.PI / 2, 16);
    const k = 1 - 2 * m;
    for (let i = 16; i >= 0; i--) { const a = -Math.PI / 2 + Math.PI * i / 16; pts.push([mx + Math.cos(a) * mr * k, my + Math.sin(a) * mr]); }
    p.fill(pts, '#ffeeb0', { under: '#d9bf78', gap: 3.4, w: 3.8, ang: -.5 });
    if (m > .7) { p.dot(mx + mr * .3, my - mr * .2, mr * .14, '#e8cf8a', .7); p.dot(mx - mr * .1, my + mr * .35, mr * .2, '#e8cf8a', .6); }
  }
  if (!land) return;
  // hills
  const hill = (base, amp, k, c, under, hs) => {
    const pts = [[-20, horizon + 30]];
    for (let i = 0; i <= 14; i++) pts.push([lerp(-20, W + 20, i / 14), base - amp * (.5 + .5 * Math.sin(i * k + hs)) - amp * .35 * Math.sin(i * k * 2.3 + hs * 2)]);
    pts.push([W + 20, horizon + 30]);
    p.fill(spline(pts, false, 4), c, { under, gap: 5.5 * u + 2, w: 6 * u + 2, ang: .12, a: .8, vary: .06 });
  };
  hill(horizon - 40 * u - 24, 52 * u + 10, .62, '#2b3f6f', '#1b2a52', 1.3);
  hill(horizon - 10 * u - 14, 34 * u + 6, .9, '#24425a', '#152a41', 4.1);
  // the neighbours, one window at a time
  const house = (x, y, s, lit) => {
    p.fill([[x - 15 * s, y], [x + 15 * s, y], [x + 15 * s, y - 11 * s], [x - 15 * s, y - 11 * s]], '#33394f', { under: '#1d2338', gap: 3, w: 3 });
    p.fill([[x - 20 * s, y - 10 * s], [x + 20 * s, y - 10 * s], [x + 11 * s, y - 21 * s], [x - 11 * s, y - 21 * s]], '#4b4f69', { under: '#262b42', gap: 3, w: 3 });
    p.fill(rect(x - 6 * s, y - 8.4 * s, 9 * s, 6 * s), lit ? '#ffcb5e' : '#1b2035', { under: lit ? '#c98d32' : '#141829', gap: 2, w: 2.2 });
  };
  const hy = horizon - 8 * u, hs = .8 * u + .35;
  house(W * .1, hy, hs, year < 5);
  if (!L.tall) house(W * .2, hy - 5 * u, hs * .72, year < 3);
  if (!L.tall) house(W * .93, hy - 3 * u, hs * .8, year < 2);
}

/** Grass, bench and the things lying on it. `year` 0..5 */
export function benchFront(p, L, { year = 0 } = {}) {
  const { W, H, cs, ground } = L;
  p.r = rng(91 + year);
  const r = rng(5);
  const g0 = ground - 7 * cs;
  const grass = [[-20, H + 20], [-20, g0]];
  for (let i = 0; i <= 10; i++) grass.push([W * i / 10, g0 + Math.sin(i * 2.2) * 3]);
  grass.push([W + 20, g0], [W + 20, H + 20]);
  p.fill(grass, '#2f5a48', { under: '#16302c', gap: 5, w: 6, ang: .06, a: .85, j: 3, vary: .08 });
  p.fill(grass, '#3c7053', { gap: 13, w: 5, ang: -.2, a: .5, j: 9, vary: .1 });
  const tufts = Math.round(W / 15);
  for (let i = 0; i < tufts; i++) {
    const x = r() * W, y = g0 + r() ** 1.6 * (H - g0) * .92 + 3, h = (5 + r() * 9) * Math.min(1.5, cs * .7), c = r() > .5 ? '#5b9668' : '#477f5d';
    for (const k of [-1, 0, 1]) p.line([[x + k * 2, y], [x + k * h * .38, y - h * (1 - Math.abs(k) * .25)]], c, 1.8, { a: .9, j: .6 });
    if (r() > .84) p.dot(x, y - h, 2.3, r() > .5 ? '#ffe9a8' : '#f4b6c0');
  }
  drawBench(p, L, { year });
}

/** The bench and what is lying on it. */
export function drawBench(p, L, { year = 0 } = {}) {
  const { W, cs, bench, gx, kx } = L;

  const x0 = Math.max(-30, gx - 62 * cs), x1 = Math.min(W + 30, kx + 58 * cs), th = 6.5 * cs;
  for (const x of [x0 + 12 * cs, (x0 + x1) / 2 + 6 * cs, x1 - 12 * cs]) {
    p.fill(rect(x - 3.4 * cs, bench + 4 * cs, 6.8 * cs, 39 * cs), '#8d5a38', { under: '#4a2e24', gap: 3, w: 3.2, ang: 1.5 });
  }
  p.fill(rect(x0, bench + th * .7, x1 - x0, th * 1.05), '#7c4d31', { under: '#46291f', gap: 3, w: 3.4, ang: .02 });
  p.fill([[x0 - 2 * cs, bench - th * .55], [x1 + 2 * cs, bench - th * .55], [x1 + 4 * cs, bench + th * .85], [x0 - 4 * cs, bench + th * .85]], '#b27a4c', { under: '#6d4430', gap: 3, w: 3.6, ang: .015, vary: .13 });
  p.line([[x0, bench + th * .1], [x1, bench + th * .1]], '#7a4b30', 1.5, { a: .7, j: 1 });
  p.line([[x0 - 3 * cs, bench + th * .85], [x1 + 3 * cs, bench + th * .85]], '#5a3626', 2, { j: .8 });

  // mosquito-coil pig
  const pig = [gx - 41 * cs, bench - 9 * cs];
  p.fill(arc(...pig, 11.5 * cs, 9 * cs), '#e9e4dc', { under: '#9a93a0', gap: 2.8, w: 3 });
  p.solid(arc(pig[0] - 5.4 * cs, pig[1] + .6 * cs, 5.4 * cs, 5.2 * cs), '#3a2f3a');
  p.line(arc(pig[0] - 5.4 * cs, pig[1] + 1.6 * cs, 3 * cs, 2.4 * cs, .4, 5.8, 10), '#4f9a63', 1.8, { j: .4 });
  p.dot(pig[0] - 3 * cs, pig[1] + 2.6 * cs, 1.4 * cs, '#ff7a45');
  p.fill([[pig[0] + 2 * cs, pig[1] - 8 * cs], [pig[0] + 5 * cs, pig[1] - 13 * cs], [pig[0] + 8 * cs, pig[1] - 7 * cs]], '#e9e4dc', { under: '#9a93a0', gap: 2, w: 2.2 });
  p.dot(pig[0] + 7.6 * cs, pig[1] - 1.6 * cs, 1.1 * cs, '#3a2f3a');
  p.dot(pig[0] + 11.4 * cs, pig[1] + 1 * cs, 2.6 * cs, '#e9b9b0');
  // watermelon
  if (year < 5) {
    const wm = lerp(gx, kx, .53), wy = bench - 2.4 * cs;
    p.line(arc(wm, wy, 11.5 * cs, 2.6 * cs, 0, TAU, 16), '#e8eef4', 3, { closed: true });
    p.solid(arc(wm, wy, 11 * cs, 2.2 * cs), '#b9c6d6');
    for (const [dx, k] of [[-4.4, -1], [4.2, 1]]) {
      const x = wm + dx * cs, tri = [[x - 6.4 * cs, wy - 2.4 * cs], [x + 6.4 * cs, wy - 2.4 * cs], [x + k * 1.4 * cs, wy - 13.5 * cs]];
      p.fill(tri, '#ef5b52', { under: '#a3333a', gap: 2.4, w: 2.7 });
      p.line([tri[0], tri[1]], '#3f8f58', 3.4, { j: .4 }); p.line([[tri[0][0] + 2, tri[0][1] - 2.4], [tri[1][0] - 2, tri[1][1] - 2.4]], '#eaf4d8', 1.5, { j: .3 });
      for (const [a, b] of [[-2, 5], [1.6, 4.4], [.3, 8]]) p.dot(x + a * cs, wy - b * cs, .75 * cs, '#2b1a22');
    }
  } else {
    const wm = lerp(gx, kx, .5), wy = bench - 3 * cs;
    p.fill([[wm - 5 * cs, wy], [wm + 5 * cs, wy], [wm + 4.2 * cs, wy - 9 * cs], [wm - 4.2 * cs, wy - 9 * cs]], '#7fa3ad', { under: '#3f5b66', gap: 2.4, w: 2.6 });
  }
}

/** Notebook and crayons beside the child. Nobody mentions them until later. */
export function notebook(p, x, y, cs, { open = false, t = 0 } = {}) {
  p.id('note');
  const w = 15 * cs, h = 5.6 * cs;
  p.fill([[x - w * .62, y], [x + w * .62, y], [x + w * .5, y - h], [x - w * .5, y - h]], open ? '#fbf4e2' : '#f0b44a', { under: open ? '#bfb096' : '#9c6b2d', gap: 2.2, w: 2.5, ang: 0 });
  if (open) for (let i = 0; i < 3; i++) p.line([[x - w * .34, y - h * (.25 + i * .24)], [x + w * .3, y - h * (.25 + i * .24)]], '#e08a63', 1.1, { a: .8 });
  else p.line([[x - w * .22, y - h * .5], [x + w * .22, y - h * .5]], '#fff6de', 2.4);
  const cr = ['#e4533f', '#4f8ad6', '#54a36b'];
  cr.forEach((c, i) => p.line([[x + w * (.66 + i * .13), y - 1.2 * cs], [x + w * (.78 + i * .15), y - 5.6 * cs]], c, 2.2 * cs, { j: .2 }));
}

/** Coil smoke, drifting. */
export function smoke(p, L, t) {
  const { cs, gx, bench } = L, x0 = gx - 46 * cs, y0 = bench - 18 * cs;
  p.id('smoke');
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const q = i / 12;
    pts.push([x0 + Math.sin(q * 5 - t * 1.1) * 5 * cs * q + q * -9 * cs + Math.sin(t * .4) * 5 * q * cs, y0 - q * 62 * cs]);
  }
  for (let i = 0; i < 11; i++) p.line([pts[i], pts[i + 1]], '#cbd3ea', (1.4 + i * .28) * Math.min(1.6, cs), { a: .52 * (1 - i / 11), j: .5 });
}

/** Trust, in insect form. */
export function fireflies(p, L, n, t, kidTop) {
  const { cs, kx } = L;
  for (let i = 0; i < 3; i++) {
    const k = clamp(n - i);
    if (k <= 0) continue;
    const a = t * (.5 + i * .13) + i * 2.1, away = 1 - k;
    const x = kx + Math.cos(a) * (15 + i * 7) * cs + away * 60 * cs, y = kidTop - 13 * cs + Math.sin(a * 1.7 + i) * 9 * cs - i * 6 * cs - away * 90 * cs;
    const pulse = .72 + .28 * Math.sin(t * 2.6 + i * 1.9), R = 12 * cs;
    const g = p.ctx.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, `rgba(226,255,130,${.85 * k * pulse})`); g.addColorStop(1, 'rgba(190,240,90,0)');
    p.ctx.globalAlpha = p.alpha; p.ctx.fillStyle = g; p.ctx.fillRect(x - R, y - R, R * 2, R * 2); p.ctx.globalAlpha = 1;
    p.dot(x, y, 2.3 * cs, '#f6ffc0', k);
  }
}

