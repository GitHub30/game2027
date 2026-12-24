// Daylight things: the river, the pillar in the hall, and the pages of a child's notebook.

import { TAU, clamp, invLerp, lerp } from './util.js';
import { arc, spline, rect } from './crayon.js';
import { fish, grandpa, growth, kid, kidHeight } from './art.js';
import { puller } from './tale.js';

export const CREAM = '#f3ead6';
const INK = '#4a3830';

/** A picture on a page, with room for writing beside or below it. */
export function pageFrame(W, H) {
  if (W / H < .8) {
    const w = Math.min(W * .86, 460), h = w * .68;
    return { x: (W - w) / 2, y: Math.max(64, H * .5 - h * 1.12), w, h, tall: true };
  }
  const w = Math.min(W * .47, H * .98), h = w * .68;
  return { x: W * .5 - w * .98, y: (H - h) * .46, w, h, tall: false };
}

/** A picture with narration underneath it. */
export function storyFrame(W, H) {
  const w = Math.min(W * .88, H * .84), h = w * .68;
  return { x: (W - w) / 2, y: Math.max(20, H * (W / H < .8 ? .42 : .4) - h / 2), w, h };
}

/** The last page: a graph above, numbers and buttons below (or beside). */
export function endFrame(W, H) {
  if (W / H < .8) { const w = Math.min(W * .9, 520); return { x: (W - w) / 2, y: 54, w, h: Math.min(w * .62, H * .3) }; }
  const w = Math.min(W * .47, 640); return { x: W * .5 - w - 8, y: H * .16, w, h: Math.min(w * .72, H * .66) };
}

function inFrame(p, F, x0, ww, draw) {
  const { ctx } = p, k = F.w / ww, hh = F.h / k;
  ctx.save();
  ctx.beginPath(); ctx.rect(F.x, F.y, F.w, F.h); ctx.clip();
  ctx.translate(F.x, F.y); ctx.scale(k, k); ctx.translate(-x0, hh - 102);
  draw(k);
  ctx.restore();
  p.id('frame');
  p.line(rect(F.x, F.y, F.w, F.h), INK, 2.2, { closed: true, j: 1.6 });
}

function sun(p, x, y, r, c = '#f0704a') {
  p.id('sun');
  p.fill(arc(x, y, r, r, 0, TAU, 18), c, { gap: 1.7, w: 1.9, a: .95 });
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .2; p.line([[x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35], [x + Math.cos(a) * r * 1.85, y + Math.sin(a) * r * 1.85]], c, 1.3); }
}

/**
 * The day it happened. `left` is where the picture is cut off on the left:
 * the prologue does not show everything.
 */
export function river(p, F, { left = 0, width = 150, t = 0, jump = 0, face = 'fluster', kidFace = 'wow', gone = 0, look = 1 } = {}) {
  inFrame(p, F, left, width, () => {
    p.id('sky');
    p.fill(rect(-5, -30, 165, 100), '#9fd0ec', { gap: 3.1, w: 2.6, ang: -.32, a: .56, j: 2 });
    sun(p, 131, 15, 8.4);
    p.id('cloud'); p.line(spline([[76, 18], [80, 11], [88, 12], [92, 7], [100, 10], [104, 16], [98, 20], [82, 20]], true, 5), '#ffffff', 3.2, { closed: true }); p.fill(spline([[76, 18], [80, 11], [88, 12], [92, 7], [100, 10], [104, 16], [98, 20], [82, 20]], true, 5), '#ffffff', { gap: 2, w: 2.2 });
    p.id('hills');
    p.fill(spline([[-6, 70], [-6, 52], [20, 44], [46, 54], [74, 47], [104, 55], [132, 46], [158, 54], [158, 70]], true, 4), '#86bd74', { under: '#bcd9a4', gap: 2.5, w: 2.6, ang: .4, a: .85 });
    p.id('water');
    p.fill(rect(-5, 68, 165, 40), '#4f97d2', { under: '#9cc9ea', gap: 2.7, w: 2.8, ang: .02, a: .8, j: 2 });
    for (let i = 0; i < 7; i++) { const x = 66 + (i * 37 % 82), y = 73 + (i * 13 % 25); p.line([[x, y], [x + 4, y - 1.4], [x + 8, y], [x + 12, y - 1.2]], '#e4f3ff', 1.1); }
    p.id('pier');
    for (const x of [4, 36, 66]) p.fill(rect(x, 64, 4.4, 30), '#8d5e3c', { under: '#6b452f', gap: 2, w: 2.1, ang: 1.5 });
    p.fill([[-6, 60], [76, 60], [78, 66.5], [-6, 66.5]], '#c08c58', { under: '#94683f', gap: 1.9, w: 2.1, ang: .01 });
    // two rods; two floats
    p.id('rodk'); p.line(spline([[30, 50], [58, 26], [84, 13]], false, 6), '#a8743e', 1.5, { j: .3 }); p.line([[84, 13], [87, 44], [88, 73]], '#6d6a72', .55, { j: .2 });
    p.dot(88, 73.6 + Math.sin(t * 2) * .7, 1.7, '#e4533f'); p.line([[86.6, 73.6 + Math.sin(t * 2) * .7], [89.4, 73.6 + Math.sin(t * 2) * .7]], '#fff', .8);
    const { ctx } = p;
    if (left < 30) { ctx.save(); ctx.translate(23, 60); ctx.scale(.42, .42); kid(p, { age: 5, face: kidFace, lookX: look, t, arms: kidFace === 'wow' ? 'up' : 'rest' }); ctx.restore(); }
    ctx.save(); ctx.translate(55, 60); ctx.scale(.45, .45); grandpa(p, { face, hands: [[4, -30], [14, -34]], grip: true, look: 1, t }); ctx.restore();
    p.id('rodg'); p.line(spline([[59, 47], [80, 34], [98, 25]], false, 6), '#8a5a35', 1.9, { j: .3 });
    const fx = 116 + jump * 10, fy = 78 - Math.sin(clamp(jump) * Math.PI) * 38;
    p.line(spline([[98, 25], [101 + jump * 3, 38 + Math.sin(t * 5) * 2], [97 + jump * 6, 52]], false, 5), '#6d6a72', .6, { j: .2 });
    if (jump > .02 && jump < .98 && !gone) {
      for (let i = 0; i < 5; i++) p.line([[112 + i * 2.4, 72 - i % 2 * 3], [111 + i * 2.8, 67 - i % 3 * 3]], '#dff1ff', 1.2);
      fish(p, fx, fy, 13, { g: 0, t: t * 2, dir: 1, rot: lerp(-1, 1.1, jump), bend: .7, name: 'small' });
    }
    if (jump >= .98 || gone) for (const r of [4, 7.5]) p.line(arc(127, 76, r * 1.6, r * .5, 0, TAU, 14), '#e9f6ff', 1, { closed: true });
  });
}

/** Twenty centimetres, measured properly. */
export function ruler(p, F, t = 0) {
  const { x, y, w, h } = F, len = w * .74, x0 = x + w * .5 - len / 2, ry = y + h * .66, rh = h * .17;
  fish(p, x + w * .5, y + h * .4, len, { g: 0, t, name: 'truth' });
  p.id('ruler');
  p.fill(rect(x0 - 6, ry, len + 12, rh), '#dcb56c', { under: '#b58a45', gap: 3.4, w: 3.8, ang: .01 });
  p.line(rect(x0 - 6, ry, len + 12, rh), '#7b5426', 2.2, { closed: true });
  for (let i = 0; i <= 20; i++) p.line([[x0 + len * i / 20, ry + 2], [x0 + len * i / 20, ry + rh * (i % 10 ? i % 5 ? .28 : .42 : .55)]], '#5d3d1b', 1.7, { j: .2 });
  for (const v of [0, 10, 20]) p.text(String(v), clamp(x0 + len * v / 20, x0 + 5, x0 + len - 9), ry + rh * .78, rh * .36, '#5d3d1b', { font: 'Yomogi' });
}

/** That is you. */
export function portrait(p, W, H, s, t) {
  const { ctx } = p, k = Math.min(W / 150, H / 190);
  p.id('halo');
  p.fill(arc(W / 2, H * .41, 62 * k, 58 * k, 0, TAU, 30), '#f6cf7c', { gap: 6, w: 6, a: .6, ang: -.5 });
  ctx.save(); ctx.translate(W / 2, H * .41 + 52 * k); ctx.scale(k * 1.35, k * 1.35);
  ctx.beginPath(); ctx.rect(-80, -140, 160, 137); ctx.clip();
  grandpa(p, { face: s.face || 'smile', t, look: s.look || 0, blink: t % 3.7 < .13, hands: s.wave ? [null, [38, -62 + Math.sin(t * 9) * 4]] : null });
  ctx.restore();
}

/** A sheet nobody has written on. */
export function lines(p, W, H) {
  p.id('ruled');
  const F = pageFrame(W, H);
  p.line(rect(F.x, F.y, F.w, F.h), '#cdbfa3', 1.6, { closed: true, j: 1 });
}

export function coverFrame(W, H) {
  const w = Math.min(W * .76, H * .54), h = w * 1.3;
  return { x: (W - w) / 2, y: (H - h) * .36, w, h };
}

/** What the notebook looked like from outside, all those years. */
export function cover(p, W, H, s, t) {
  const { x, y, w, h } = coverFrame(W, H), u = w / 100;
  p.id('cover');
  p.fill(rect(x + 5 * u, y + 5 * u, w, h), '#cdb994', { gap: 5, w: 6, a: .7 });
  p.fill(rect(x, y, w, h), '#f0b44a', { under: '#c98a2c', gap: 4.4, w: 5, ang: -.5 });
  p.line(rect(x, y, w, h), INK, 2.6, { closed: true, j: 1 });
  p.fill(rect(x, y, 9 * u, h), '#c2503c', { under: '#8f3427', gap: 3.4, w: 3.8, ang: 1.5 });
  const lab = rect(x + 18 * u, y + 12 * u, 72 * u, 50 * u);
  p.fill(lab, '#fffaf0', { under: '#efe4cc', gap: 3.4, w: 4 }); p.line(lab, INK, 1.8, { closed: true });
  const fit = (str, max) => Math.min(max, 66 / ([...str].reduce((n, c) => n + (c.charCodeAt(0) < 0x2000 ? .56 : 1), 0))) * u;
  s.words.forEach((str, i) => p.text(str, x + 54 * u, y + [21, 34, 51][i] * u, fit(str, [7, 9.5, 10.5][i]), i === 2 ? '#a63c30' : INK, { font: 'Yomogi' }));
  fish(p, x + 54 * u, y + 94 * u, 58 * u, { g: 1.2, t, still: true, rot: -.1, name: 'cover' });
  const k = s.sun ?? 1;
  p.id('coversun'); p.fill(arc(x + 81 * u, y + 74 * u, 5.5 * u, 5.5 * u, 0, TAU, 14), '#e4533f', { gap: 2.4, w: 2.8, a: k });
}

/** The only picture drawn by a grown-up. */
export function universe(p, F, t) {
  inFrame(p, F, 0, 150, () => {
    const cy = 50, r = 40;
    p.id('uni');
    p.fill(arc(75, cy, r, r, 0, TAU, 40), '#26356a', { under: '#1b2550', gap: 3, w: 3.4, ang: -.5 });
    p.line(arc(75, cy, r, r, 0, TAU, 40), '#141b38', 1.6, { closed: true });
    for (let i = 0; i < 34; i++) { const a = i * 2.4, d = Math.sqrt((i + .5) / 34) * r * .94; p.dot(75 + Math.cos(a) * d, cy + Math.sin(a) * d, .6 + (i % 3) * .3, i % 4 ? '#ffeebb' : '#cfdcff'); }
    fish(p, 75, cy - 9, 132, { g: 9.6, t: 0, still: true, name: 'uni' });
    const { ctx } = p;
    p.id('dot'); p.fill(arc(75, cy + 31, 7, 7, 0, TAU, 14), '#4f97d2', { under: '#2d5f94', gap: 1.8, w: 2 }); p.fill(arc(74, cy + 28.4, 3.6, 2.4, 0, TAU, 10), '#6fb46a', { gap: 1.5, w: 1.7 });
    p.line([[67.5, cy + 23], [83, cy + 23]], '#b27a4c', 1.6); p.line([[69, cy + 23], [69.6, cy + 26]], '#8d5a38', 1.2); p.line([[81.4, cy + 23], [80.6, cy + 26]], '#8d5a38', 1.2);
    ctx.save(); ctx.translate(71.5, cy + 22.6); ctx.scale(.125, .125); grandpa(p, { old: 1, face: 'smile', t: 0 }); ctx.restore();
    ctx.save(); ctx.translate(79, cy + 22.6); ctx.scale(.125, .125); kid(p, { age: 28, face: 'smile', t: 0 }); ctx.restore();
  });
}

/** Full marks. q draws it on, stroke by stroke. */
export function flower(p, F, q) {
  const r = F.w * .13, cx = F.x + F.w * .86, cy = F.y + F.h * (F.tall ? .98 : 1.02), pts = [];
  for (let i = 0; i <= 46; i++) { const a = i / 46 * TAU * 2.3 - 1.2, d = r * .5 * i / 46 + 1; pts.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]); }
  const [ex, ey] = pts[46], a0 = Math.atan2(ey - cy, ex - cx);
  for (let i = 1; i <= 70; i++) { const a = a0 + i / 70 * TAU, d = r * (.62 + .3 * Math.abs(Math.sin(i / 70 * Math.PI * 7))); pts.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]); }
  p.id('flower');
  const n = Math.max(2, Math.round(pts.length * clamp(q)));
  p.line(pts.slice(0, n), '#fbf4e2', 7, { j: .6, a: .85 });
  p.id('flower'); p.line(pts.slice(0, n), '#d8402f', 3.6, { j: .6 });
}

/** One evening's entry. Sizes are on a log scale so the animal grows steadily from page to page. */
export function entry(p, F, v, { s = 0, n = 0, t = 0, label = '' } = {}) {
  const hand = [2, 1.6, 1.2, .85, .6][s], old = p.wob;
  p.wob = hand;
  inFrame(p, F, 0, 150, () => {
    const g = growth(v.L), wy = 76, pale = s === 4;
    p.id('esky' + s);
    if (s > 0) p.fill(rect(-5, -30, 165, 108), pale ? '#c9d3dc' : '#a9d5ee', { gap: 4 - s * .3, w: 2.5, ang: -.32, a: pale ? .3 : .5, j: 2.4 });
    if (!pale) sun(p, 16, 14, 7.6 - s * .5);
    if (v.H) { // something to compare the leap with
      p.id('ref'); const h = clamp(lerp(26, 9, invLerp(0, 4.2, Math.log(v.H))), 7, 30), c = pale ? '#8d929c' : '#c96a4f';
      p.fill(rect(134 - h * .5, wy - h * .5, h, h * .5), pale ? '#c4c4c8' : '#f2dcb0', { gap: 2, w: 2.1 }); p.fill([[134 - h * .7, wy - h * .46], [134, wy - h], [134 + h * .7, wy - h * .46]], c, { gap: 2, w: 2.1 });
    }
    p.id('ewater' + s);
    p.fill(rect(-5, wy, 165, 40), pale ? '#9fb0c4' : '#5a9fd8', { under: pale ? '#dfe3e6' : s ? '#aed3ee' : null, gap: 3, w: 2.8, ang: .02, a: .75, j: 2.4 });
    p.fill([[-6, wy - 3], [48, wy - 3], [52, wy + 30], [-6, wy + 30]], pale ? '#a9a99a' : '#8cb86f', { under: pale ? '#cfcec2' : '#6f9857', gap: 2.6, w: 2.7, a: .85 });
    const len = lerp(17, 112, invLerp(0, 7, g)), up = v.H ? lerp(15, 50, invLerp(-.2, 4.4, Math.log(v.H))) : 11;
    const fx = 96 - len * .06, fy = wy - up, N = Math.min(24, v.N || 1);
    const step = Math.min(8.5, 38 / Math.max(1, N)), h = clamp(30 - N * .75, 17, 30);
    const { ctx } = p;
    for (let i = N - 1; i >= 0; i--) { ctx.save(); ctx.translate(42 - i * step, wy - 2.5); puller(p, i, h, t + n, .5); ctx.restore(); }
    p.id('eline'); p.line(spline([[46, wy - h * .5], [56, wy - h * 1.25], [66, wy - h * 1.15]], false, 6), '#8a5a35', 1.6, { j: .3 });
    p.line([[66, wy - h * 1.15], [fx - len * .4, fy - len * .16]], '#6d6a72', .6, { j: .2 });
    for (let i = 0; i < 6; i++) p.line([[fx + (i - 2.5) * 5, wy - 1], [fx + (i - 2.5) * 6.4, wy - 7 - (i % 3) * 3]], pale ? '#8fa3b8' : '#5a9fd8', 1.6);
    fish(p, fx, fy, len, { g, t: 0, still: true, rot: .5, bend: .55, name: 'e' + s });
    if (label) { // measured, as any proper observation should be
      const y = Math.min(97, fy + len * .3 + 9), a = clamp(len * .46, 12, 66), x = clamp(fx, a + 4, 146 - a);
      p.id('rule'); p.line([[x - a, y], [x + a, y]], '#b0473a', 1.1, { j: .5 });
      for (const d of [-1, 1]) p.line([[x + d * (a - 3), y - 2.4], [x + d * a, y], [x + d * (a - 3), y + 2.4]], '#b0473a', 1.1, { j: .3 });
      p.text(label, x, y - 4.6, 8.6, '#a63c30', { halo: '#fbf4e2' });
    }
  });
  p.wob = old;
}

// ───────────────────────────────────────────── the pillar in the hall

const AGES = [5, 7, 9, 12, 15];

export function hallLayout(W, H) {
  const tall = W / H < .8, u = Math.min(W / 168, H * (tall ? .4 : .52) / 126), floor = H * (tall ? .665 : .74);
  return { W, H, u, floor, cx: W / 2, pw: 27 * u };
}

export function hall(p, W, H, i) {
  const { u, floor, cx, pw } = hallLayout(W, H);
  p.id('wall');
  p.fill(rect(-10, -10, W + 20, floor + 10), '#ead4a6', { gap: 8, w: 9, ang: .04, a: .5, j: 5, vary: .1 });
  // open shoji, summer outside
  for (const [x, w] of [[cx - W * .5, W * .5 - pw * 1.9], [cx + pw * 1.9, W * .5 - pw * 1.9]]) {
    const y = floor - 128 * u, h = 118 * u;
    p.fill(rect(x, y, w, h), '#a8d8ef', { under: '#d6eef6', gap: 5, w: 5, ang: -.3, a: .6 });
    p.fill(spline([[x - 6, y + h], [x - 6, y + h * .56], [x + w * .25, y + h * .42], [x + w * .55, y + h * .58], [x + w * .8, y + h * .46], [x + w + 6, y + h * .6], [x + w + 6, y + h]], true, 4).map(([a, b]) => [clamp(a, x, x + w), Math.min(b, y + h)]), '#7cbb6c', { under: '#a9d194', gap: 4.4, w: 4.6, ang: .5, a: .85 });
    p.line(rect(x, y, w, h), '#8a5a38', 5 * Math.min(1.5, u * .6), { closed: true, j: 1.2 });
  }
  p.fill([[-10, floor], [W + 10, floor], [W + 10, H + 10], [-10, H + 10]], '#cdbf72', { under: '#e2d79c', gap: 5, w: 5.4, ang: .01, a: .7 });
  for (let k = -3; k <= 3; k++) p.line([[cx + k * W * .19, floor], [cx + k * W * .34, H + 6]], '#8b9a53', 2.4, { a: .6 });
  p.line([[-6, floor], [W + 6, floor]], '#8a5a38', 5, { j: 1 });
  // the pillar
  const top = floor - 152 * u;
  p.fill(rect(cx - pw / 2, Math.min(top, -10), pw, floor - Math.min(top, -10)), '#b87c48', { under: '#8d5b34', gap: 3.2, w: 3.8, ang: 1.54, vary: .16 });
  for (const d of [-1, 1]) p.line([[cx + d * pw / 2, -10], [cx + d * pw / 2, floor]], '#6d4329', 2.6, { j: 1 });
  // old marks
  for (let k = 0; k < i; k++) markLine(p, W, H, k, 1);
}

function markLine(p, W, H, k, q, words) {
  const { u, floor, cx, pw } = hallLayout(W, H), y = floor - kidHeight(AGES[k]) * u;
  p.id('mark' + k);
  p.line([[cx - pw * .42, y], [cx - pw * .42 + pw * .84 * q, y]], '#3b2519', 2.6, { j: .4 });
  if (words && q > .9) p.text(words, cx, y + 7.5 * u, 6.6 * u, '#3b2519', { font: 'Yomogi' });
}

export function hallPeople(p, W, H, { i, t, mark, words, face = 'smile' }) {
  const { u, floor, cx, pw } = hallLayout(W, H), { ctx } = p;
  for (let k = 0; k < i; k++) p.text(words[k], cx, floor - kidHeight(AGES[k]) * u + 7.5 * u, 6.6 * u, '#3b2519', { font: 'Yomogi', a: .85 });
  markLine(p, W, H, i, mark, words[i]);
  const y = floor + 5 * u, hy = -kidHeight(AGES[i]);
  ctx.save(); ctx.translate(cx + pw * .5 + 21 * u, y); ctx.scale(u, u); kid(p, { age: AGES[i], stand: true, face, t, arms: 'rest', blink: t % 4.3 < .12 }); ctx.restore();
  ctx.save(); ctx.translate(cx - pw * .5 - 31 * u, y); ctx.scale(u, u);
  grandpa(p, { stand: true, old: i / 5, face: 'smile', t, hands: [null, [23 + mark * 12, clamp(hy + 5, -112, -40)]], look: 1 }); ctx.restore();
}

// ───────────────────────────────────────────── title lettering

const STROKES = {
  尾: [[[16, 13], [48, 12], [82, 12], [79, 33]], [[20, 34], [78, 33]], [[20, 13], [20, 46], [14, 74], [4, 94]], [[74, 43], [54, 50], [34, 54]], [[31, 66], [82, 59]], [[25, 81], [88, 73]], [[55, 50], [55, 80], [60, 93], [80, 94], [92, 88], [93, 78]]],
  ひ: [[[8, 30], [24, 28], [42, 22], [26, 46], [24, 72], [40, 90], [60, 78], [68, 50], [68, 24], [76, 46], [92, 62]]],
  れ: [[[30, 6], [30, 94]], [[8, 33], [36, 27], [22, 50], [6, 72], [30, 48], [48, 28], [62, 28], [62, 48], [56, 74], [66, 90], [84, 82]]],
};

export function logo(p, x, y, size, t, lang, a = 1) {
  const { ctx } = p, old = p.alpha;
  p.alpha = old * a;
  if (lang === 'ja') {
    const k = size / 100, gap = 104;
    ctx.save(); ctx.translate(x - (gap * 2 + 100) * k / 2 - 9 * k, y - size / 2); ctx.scale(k, k);
    ['尾', 'ひ', 'れ'].forEach((ch, i) => {
      ctx.save(); ctx.translate(i * gap, 0);
      p.id('logo' + ch);
      for (const c of [['#141b38', 19, 1], ['#ffe9b8', 11, 0]]) for (const s of STROKES[ch]) p.line(s.length > 2 ? spline(s, false, 6) : s, c[0], c[1], { j: 1.5 });
      ctx.restore();
    });
    ctx.save(); ctx.translate(gap * 2 + 84, 82); ctx.rotate(-.35); tailFlourish(p, t, 46); ctx.restore();
    ctx.restore();
  } else {
    p.id('logo-en');
    p.text('Tall Tail', x - size * .1, y, size * .82, '#ffe9b8', { halo: '#141b38' });
    ctx.save(); ctx.translate(x + size * 1.72, y + size * .22); ctx.scale(size / 100, size / 100); ctx.rotate(-.3); tailFlourish(p, t, 46); ctx.restore();
  }
  p.alpha = old;
}

/** The last stroke of the title turns into the thing it is named after. */
function tailFlourish(p, t, s) {
  const w = k => Math.sin(t * 2.2 + k) * 2.4;
  p.id('flourish');
  const poly = spline([[-4, -3], [s * .3, -s * .2], [s * .72, -s * .62 + w(0)], [s * .92, -s * .44 + w(1)], [s * .66, -s * .05 + w(2)], [s * .66, s * .06 + w(2)], [s * .96, s * .4 + w(3)], [s * .76, s * .6 + w(4)], [s * .3, s * .18], [-4, 3]], true, 5);
  p.line(poly, '#141b38', 8, { closed: true });
  p.fill(poly, '#f58a56', { under: '#a8472f', gap: 3.4, w: 3.8, ang: -.3 });
  for (const [a, b] of [[.62, -.42], [.6, -.2], [.62, .22], [.66, .42]]) p.line([[s * .16, b * 6], [s * a, s * b]], '#ffd3a0', 2, { a: .85 });
}

// ───────────────────────────────────────────── the graph every observation needs

export function graph(p, F, nights, { q = 1, labels = {}, wob = 1.3, off = 0 } = {}) {
  const { x, y, w, h } = F, pad = Math.min(34, w * .1), x0 = x + pad, y0 = y + h - pad * .8, x1 = x + w - 10, y1 = y + pad * .9;
  const old = p.wob; p.wob = wob;
  p.id('graph');
  p.line([[x0, y1 - 8], [x0, y0], [x1, y0]], INK, 2.4);
  const pts = [.2, ...nights.map(d => d.v.L)], top = Math.log(Math.max(2, ...pts) / .2);
  const P = i => [lerp(x0 + 8, x1 - 16, i / Math.max(1, pts.length - 1)), lerp(y0 - 8, y1 + 8, Math.log(pts[i] / .2) / top)];
  let k = 1;
  nights.forEach((d, i) => { if (i && d.s !== nights[i - 1].s) { const X = (P(i)[0] + P(i + 1)[0]) / 2; for (let v = y1; v < y0; v += 11) p.line([[X, v], [X, v + 4]], '#b9a88c', 1.2, { j: .3 }); } });
  const n = (pts.length - 1) * q, L = [];
  for (; k <= n + 1 && k < pts.length; k++) L.push(P(k - 1));
  if (k - 1 < pts.length) L.push(P(k - 1));
  if (L.length > 1) { p.id('gline'); p.line(L, '#e06a45', 3.2, { j: .8 }); }
  L.forEach(([a, b], i) => p.dot(a, b, 3.1, i ? '#d8472f' : '#6f9fc0'));
  if (L.length) {
    const [a, b] = L[L.length - 1], len = lerp(20, 54, L.length / pts.length);
    fish(p, clamp(a - len * .5, x0 + 34, x1), Math.max(b - len * .5, y + 16), len, { g: growth(pts[L.length - 1]), still: true, rot: .3, name: 'gfish' });
  }
  if (off > 0 && L.length) { // the last telling is not on the scale
    const [a, b] = L[L.length - 1];
    p.id('off'); p.line([[a, b], [lerp(a, a + 16, off), lerp(b, -30, off)]], '#e06a45', 3.2, { j: 1 });
  }
  const f = clamp(w * .042, 11, 16);
  if (labels.title) p.text(labels.title, x + w / 2, y + f * .4, f * 1.15, INK, { font: 'Yomogi' });
  p.text(labels.lo || '', x0 + 4, y0 + f * .95, f, '#5c86a3', { align: 'left', font: 'Yomogi' });
  if (q >= 1) p.text(labels.hi || '', x1, y0 + f * .95, f, '#b0473a', { align: 'right', font: 'Yomogi' });
  p.wob = old;
}

export const sheetAt = (W, q) => lerp(W * 1.05, -W * .3, q);

/** A blank sheet sweeping across: one page being turned. */
export function turning(p, W, H, q) {
  if (q <= 0 || q >= 1) return;
  const X = sheetAt(W, q), w = W * .3 * Math.sin(q * Math.PI) + 14;
  p.id('turn');
  p.solid([[X, -20], [X + w, -20], [X + w * 1.25, H + 20], [X - w * .1, H + 20]], '#fffaf0', .98);
  p.line([[X, -20], [X - w * .1, H + 20]], '#b8a88a', 2.4);
  p.fill([[X + w * .7, -20], [X + w, -20], [X + w * 1.25, H + 20], [X + w * .86, H + 20]], '#d9cbb0', { gap: 6, w: 6, ang: 1.5, a: .5 });
}

