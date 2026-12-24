// What the story looks like in the listener's head: drawn above the bench, in chalkier colours.

import { TAU, clamp, lerp, mix, rng, smooth } from './util.js';
import { arc, spline, rect } from './crayon.js';
import { fish, growth } from './art.js';

const CH = '#aebdec', CH2 = '#7f92cf', INK = '#33232a', SKIN = '#f3c29b';

// ───────────────────────────────────────────── things to measure against

const wheel = (p, x, y, r, c = CH) => p.line(arc(x, y, r, r, 0, TAU, 14), c, 2, { closed: true, j: .5 });
const box = (p, pts, c = CH, a = .42) => { p.fill(pts, c, { gap: 6.5, w: 2.4, a: a * 1.25, ang: -.5 }); p.line(pts, c, 2, { closed: true, j: .7 }); };

/** Length references in metres. Each draws itself from (0,0) = left end on the ground, w wide. */
const LONG = [
  [.95, (p, w) => { // umbrella
    p.line([[0, -w * .06], [w * .96, -w * .06]], CH, 2); p.line(arc(w * .03, -w * .03, w * .05, w * .05, 1.6, 4.6, 6), CH, 2.4);
    box(p, [[w * .28, -w * .06], [w * .4, -w * .13], [w * .86, -w * .075], [w * .86, -w * .045], [w * .4, 0]], CH, .5);
  }],
  [1.8, (p, w) => { // bicycle
    const r = w * .19; wheel(p, r, -r, r); wheel(p, w - r, -r, r);
    p.line([[r, -r], [w * .4, -r], [w * .7, -w * .42], [w * .34, -w * .42], [r, -r]], CH, 2); p.line([[w * .4, -r], [w * .31, -w * .5]], CH, 2);
    p.line([[w - r, -r], [w * .68, -w * .55], [w * .6, -w * .56]], CH, 2); p.line([[w * .25, -w * .51], [w * .37, -w * .51]], CH, 3.4);
  }],
  [3.4, (p, w) => { // kei truck
    const r = w * .085;
    box(p, [[w * .02, -w * .12], [w * .04, -w * .36], [w * .12, -w * .52], [w * .36, -w * .52], [w * .36, -w * .12]]);
    box(p, rect(w * .37, -w * .3, w * .61, w * .17)); p.line([[w * .13, -w * .46], [w * .29, -w * .46], [w * .29, -w * .33], [w * .08, -w * .33], [w * .13, -w * .46]], CH, 1.8);
    wheel(p, w * .2, -r, r); wheel(p, w * .8, -r, r);
  }],
  [11, (p, w) => { // bus
    const r = w * .042;
    box(p, spline([[w * .01, -w * .05], [w * .01, -w * .25], [w * .04, -w * .28], [w * .96, -w * .28], [w * .99, -w * .25], [w * .99, -w * .05]], true, 2));
    for (let i = 0; i < 6; i++) p.line(rect(w * (.06 + i * .15), -w * .23, w * .11, w * .08), CH, 1.6, { closed: true, j: .4 });
    for (const x of [.2, .78]) wheel(p, w * x, -r, r);
  }],
  [26, (p, w) => { // whale
    const b = spline([[0, -w * .1], [w * .06, -w * .2], [w * .3, -w * .25], [w * .6, -w * .18], [w * .84, -w * .1], [w * .93, -w * .2], [w, -w * .23], [w * .96, -w * .08], [w * .86, -w * .04], [w * .6, 0], [w * .2, 0], [w * .03, -w * .03]], true, 4);
    box(p, b); p.dot(w * .15, -w * .11, 2, CH); p.line(spline([[w * .2, -w * .26], [w * .2, -w * .34], [w * .14, -w * .37]], false, 4), CH, 2); p.line(spline([[w * .2, -w * .34], [w * .26, -w * .37]], false, 4), CH, 2);
  }],
  [71, (p, w) => { // jumbo jet
    box(p, spline([[0, -w * .1], [w * .06, -w * .165], [w * .2, -w * .17], [w * .86, -w * .14], [w, -w * .12], [w * .84, -w * .075], [w * .1, -w * .07]], true, 4));
    box(p, [[w * .82, -w * .14], [w * .93, -w * .29], [w * .99, -w * .29], [w * .95, -w * .13]]); box(p, [[w * .36, -w * .1], [w * .62, 0], [w * .7, 0], [w * .56, -w * .1]]);
    for (let i = 0; i < 9; i++) p.dot(w * (.14 + i * .075), -w * .125, 1.2, CH);
  }],
  [333, (p, w) => { // a very large tower, lying down for comparison
    const h = w * .24; p.line([[0, -h], [w * .5, -h * .62], [w * .8, -h * .53], [w, -h * .5], [w * .8, -h * .47], [w * .5, -h * .38], [0, 0]], CH, 2.2);
    for (let i = 0; i < 7; i++) { const a = i / 7 * .8, q = lerp(1, .06, a / .8), q2 = lerp(1, .06, Math.min(1, (a + .1) / .8)); p.line([[w * a, -h * (.5 + q / 2)], [w * (a + .1), -h * (.5 - q2 / 2)]], CH, 1.5); p.line([[w * a, -h * (.5 - q / 2)], [w * (a + .1), -h * (.5 + q2 / 2)]], CH, 1.5); }
    box(p, rect(w * .42, -h * .78, w * .05, h * .56));
  }],
];

/** Height references. Each stands on (0,0), h tall. */
const TALL = [
  [1.6, (p, h) => { // a grown-up, waving
    const r = h * .1;
    p.line(arc(0, -h * .89, r, r * 1.08, 0, TAU, 14), CH, 2.2, { closed: true, j: .4 });
    box(p, spline([[-h * .1, -h * .76], [h * .1, -h * .76], [h * .13, -h * .38], [-h * .13, -h * .38]], true, 2), CH, .5);
    for (const s of [-1, 1]) p.line([[s * h * .06, -h * .37], [s * h * .07, -h * .02], [s * h * .11, -h * .01]], CH, 2.4, { j: .4 });
    p.line([[-h * .11, -h * .73], [-h * .2, -h * .54], [-h * .16, -h * .42]], CH, 2.2, { j: .4 }); p.line([[h * .11, -h * .73], [h * .23, -h * .78], [h * .27, -h * .95]], CH, 2.2, { j: .4 });
  }],
  [6.5, (p, h) => { // farmhouse
    box(p, rect(-h * .55, -h * .48, h * 1.1, h * .48)); box(p, [[-h * .72, -h * .44], [-h * .36, -h], [h * .36, -h], [h * .72, -h * .44]], CH, .6);
    p.line(rect(-h * .36, -h * .34, h * .28, h * .34), CH, 1.8, { closed: true }); p.line(rect(h * .1, -h * .34, h * .28, h * .16), CH, 1.8, { closed: true });
  }],
  [12, (p, h) => { // utility pole
    p.line([[0, 0], [0, -h]], CH, 3.4); p.line([[-h * .16, -h * .93], [h * .16, -h * .93]], CH, 2.6); p.line([[-h * .13, -h * .83], [h * .13, -h * .83]], CH, 2.6);
    box(p, rect(h * .02, -h * .78, h * .09, h * .13), CH, .7); p.line(spline([[-h * .16, -h * .93], [-h * .4, -h * .87], [-h * .62, -h * .92]], false, 5), CH2, 1.5); p.line(spline([[h * .16, -h * .93], [h * .4, -h * .87], [h * .62, -h * .92]], false, 5), CH2, 1.5);
  }],
  [27, (p, h) => { // cedar
    p.line([[0, 0], [0, -h * .2]], CH, 4.5); const t = [[0, -h]];
    for (let i = 1; i <= 4; i++) t.push([h * (.05 + i * .045), -h * (1 - i * .2)], [h * (.02 + i * .03), -h * (1.01 - i * .2)]);
    const r = t.slice(0, -1), l = r.slice(1).reverse().map(([x, y]) => [-x, y]); box(p, [...r, ...l], CH, .55);
  }],
  [55, (p, h) => { // five-storied pagoda
    for (let i = 0; i < 5; i++) { const w = h * (.27 - i * .028), y = -h * i * .155; box(p, rect(-w * .55, y - h * .1, w * 1.1, h * .1), CH, .35); box(p, [[-w, y - h * .09], [-w * .55, y - h * .155], [w * .55, y - h * .155], [w, y - h * .09]], CH, .65); }
    p.line([[0, -h * .775], [0, -h]], CH, 2.6); for (let i = 0; i < 4; i++) p.line([[-h * .02, -h * (.82 + i * .035)], [h * .02, -h * (.82 + i * .035)]], CH, 1.8);
  }],
  [115, (p, h) => { // ferris wheel
    const r = h * .44; wheel(p, 0, -h * .54, r); wheel(p, 0, -h * .54, r * .84, CH2); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6 + .2; p.line([[Math.cos(a) * r, -h * .54 + Math.sin(a) * r], [-Math.cos(a) * r, -h * .54 - Math.sin(a) * r]], CH2, 1.5); }
    for (let i = 0; i < 10; i++) { const a = i * TAU / 10; p.dot(Math.cos(a) * r, -h * .54 + Math.sin(a) * r, Math.max(2, h * .035), CH); } p.line([[-h * .24, 0], [0, -h * .54], [h * .24, 0]], CH, 3);
  }],
  [333, (p, h) => { // tower
    const f = y => h * .19 * (1 - y) ** 2.1 + h * .008; const L = [], R = []; for (let i = 0; i <= 10; i++) { L.push([-f(i / 10), -h * i / 10]); R.push([f(i / 10), -h * i / 10]); }
    p.line(L, CH, 2.4); p.line(R, CH, 2.4); for (let i = 0; i < 6; i++) { p.line([L[i], R[i + 1]], CH2, 1.5); p.line([R[i], L[i + 1]], CH2, 1.5); } box(p, rect(-h * .06, -h * .43, h * .12, h * .045), CH, .8); box(p, rect(-h * .032, -h * .7, h * .064, h * .03), CH, .8);
  }],
  [900, (p, h) => box(p, spline([[-h * .95, 0], [-h * .55, -h * .42], [-h * .25, -h * .86], [0, -h], [h * .3, -h * .8], [h * .6, -h * .4], [h * .95, 0]], false, 4), CH, .5)],
  [3776, (p, h) => { // you know the one
    const o = [[-h * 1.25, 0], [-h * .6, -h * .42], [-h * .16, -h], [h * .16, -h], [h * .6, -h * .42], [h * 1.25, 0]]; box(p, o, CH, .45);
    p.fill([[-h * .33, -h * .76], [-h * .16, -h], [h * .16, -h], [h * .33, -h * .76], [h * .18, -h * .7], [h * .06, -h * .8], [-h * .08, -h * .68], [-h * .2, -h * .8]], '#f3f6ff', { gap: 2.6, w: 3 });
  }],
];

const pick = (list, unit, lo, hi, n) => list.filter(([m]) => m * unit >= lo && m * unit <= hi).slice(-n);

// ───────────────────────────────────────────── the four questions

/** Vertical position of a floating fish that is `len` px long. */
export const fishY = (L, len) => Math.max(L.headTop - 7 * L.cs - len * .2, L.top + Math.min(len * .3, (L.headTop - L.top) * .62));

function dashed(p, pts, c, w = 2) {
  const [[x0, y0], [x1, y1]] = pts, d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(d / 13));
  for (let i = 0; i < n; i++) {
    const a = i / n, b = (i + .55) / n;
    p.line([[lerp(x0, x1, a), lerp(y0, y1, a)], [lerp(x0, x1, b), lerp(y0, y1, b)]], c, w, { j: .4 });
  }
}

const RED = '#ff7f6b', PALE = '#fff4cf';

/** Length: a fish between two hands, plus something to compare it with. */
export function drawLength(p, L, s) {
  const cx = L.cx + (s.dx || 0);
  if (s.refs !== false && s.unit) {
    const base = L.top + (L.headTop - L.top) * (L.tall ? .3 : .32), old = p.alpha;
    p.alpha = old * .85 * (s.refA ?? 1);
    let x = cx - L.tw / 2 + 4;
    pick(LONG, s.unit, L.tw * .1, L.tw * .6, 2).reverse().forEach(([m, draw], i) => {
      p.id('ref' + i); p.ctx.save(); p.ctx.translate(x, base); draw(p, m * s.unit); p.ctx.restore(); x += m * s.unit + 16;
    });
    p.alpha = old;
  }
  if (s.value > 0) {
    const len = s.value * s.unit, y = fishY(L, len) + (s.bob || 0);
    fish(p, cx, y, len * (s.pop || 1), { g: growth(s.value), t: s.t, still: s.still, tail: s.flare || 0, cry: s.cry });
  }
}

export function lengthMarks(p, L, s, words) {
  const cx = L.cx + (s.dx || 0), y0 = fishY(L, s.prev * s.unit), a = s.marks;
  const old = p.alpha; p.alpha = old * a; p.id('marks');
  const f = 15 * Math.min(1.35, Math.max(1, L.cs * .55)), span = 46 * Math.min(1.5, L.cs * .6);
  for (const [v, c, w, k] of [[s.prev, PALE, words.prev, 0], [s.hi, RED, words.limit, 1]]) {
    const h = v * s.unit / 2;
    for (const d of [-1, 1]) dashed(p, [[cx + d * h, y0 - span], [cx + d * h, y0 + span * .8]], c, 2.2);
    p.text(w, clamp(cx - h, f * 1.6, L.W - f * 1.6), y0 - span - f * (.75 + (k ? 0 : 1.05)), f, c, { halo: '#1a2448' });
  }
  p.alpha = old;
}

/** Height: the same fish, clearing the landscape. */
export function drawHeight(p, L, s) {
  const base = L.floor, old = p.alpha, cx = L.cx + (s.dx || 0);
  p.alpha = old * .85 * (s.refA ?? 1);
  if (s.unit) {
    const spots = [-.37, .37, -.17];
    pick(TALL, s.unit, L.th * .11, L.th * .95, 3).reverse().forEach(([m, draw], i) => {
      p.id('tall' + i); p.ctx.save(); p.ctx.translate(cx + spots[i] * L.tw, base); draw(p, m * s.unit); p.ctx.restore();
    });
  }
  p.alpha = old;
  p.id('water');
  const x0 = cx - L.tw * .5, x1 = cx + L.tw * .5;
  for (let k = 0; k < 3; k++) {
    const pts = []; for (let i = 0; i <= 18; i++) pts.push([lerp(x0 + k * 14, x1 - k * 18, i / 18), base + k * 5 + Math.sin(i * 1.3 + (s.t || 0) * 2 + k) * 2.2]);
    p.line(pts, k ? '#5f8fd6' : '#a5cdf6', 3 - k * .5, { a: .9 - k * .22 });
  }
  if (s.value > 0) {
    const y = base - s.value * s.unit, len = clamp(L.tw * .24, 64, 150), r = rng(77);
    p.id('spray');
    dashed(p, [[cx, base - 4], [cx, y + len * .42]], '#a5cdf6', 2);
    for (let i = 0; i < 12; i++) {
      const q = r(), dx = (r() - .5) * len * (1.05 - q * .6), yy = lerp(base - 3, y + len * .5, q ** 1.4);
      if (yy < base) p.line([[cx + dx, yy], [cx + dx * 1.08, yy + 5]], '#d3e9ff', 2.4, { a: .85 });
    }
    fish(p, cx, y, len * (s.pop || 1), { g: s.g, t: s.t, rot: 1.12, bend: .95, still: s.still });
  }
}

export function heightMarks(p, L, s, words) {
  const cx = L.cx + (s.dx || 0), old = p.alpha, f = 15 * Math.min(1.35, Math.max(1, L.cs * .55));
  p.alpha = old * s.marks; p.id('marks');
  const w = clamp(L.tw * .2, 60, 130);
  for (const [v, c, t, dy] of [[s.prev, PALE, words.prev, f * .8], [s.hi, RED, words.limit, -f * .8]]) {
    const y = L.floor - v * s.unit;
    dashed(p, [[cx - w, y], [cx + w, y]], c, 2.2);
    p.text(t, cx + w + 4, y + dy * .1, f, c, { align: 'left', halo: '#1a2448' });
  }
  p.alpha = old;
}

/** For things without a ruler: last time, the limit, and where this telling landed. */
export function gauge(p, L, s, words, y) {
  const room = L.cx - L.tw / 2 - 44, w = L.tall ? Math.min(L.tw * .8, 340) : clamp(room, 150, 260), x0 = L.tall ? L.cx - w / 2 : Math.max(22, L.cx - L.tw / 2 - w - 20), f = 15 * Math.min(1.35, Math.max(1, L.cs * .55));
  const top = Math.max(s.hi, s.said || 0) * 1.08, X = v => x0 + w * clamp(v / top), old = p.alpha;
  p.alpha = old * s.marks; p.id('gauge');
  p.line([[x0, y], [x0 + w, y]], '#8fa2dc', 3, { a: .8 });
  p.line([[x0, y], [X(s.said || 0), y]], s.said > s.hi ? RED : '#ffd76a', 7, { j: .5 });
  for (const [v, c, t, up] of [[s.prev, PALE, words.prev, 0], [s.hi, RED, words.limit, 1]]) {
    p.line([[X(v), y - 13], [X(v), y + 13]], c, 2.8, { j: .4 });
    p.text(t, clamp(X(v), x0 + f, L.W - f * 1.7), y + (up && !L.tall ? -13 - f * .8 : 13 + f * .8), f, c, { halo: '#1a2448' });
  }
  p.alpha = old;
}

// ───────────────────────────────────────────── little pullers

const CREW = [
  { shirt: '#fbf6ea', pants: '#4f6fa8', hair: '#3a2a26', band: '#e4533f' },                  // grandpa, younger
  { shirt: '#b78fd0', pants: '#8f6aae', hair: '#3a2a26', bun: 1, apron: '#fbf6ea' },         // grandma
  { beast: '#c58a55', ear: 'flop' },                                                         // the dog
  { shirt: '#6aa774', pants: '#6f6655', hair: '#5a4038', cap: '#d9c48a' },                   // next door
  { beast: '#8d8796', ear: 'point' },                                                        // a cat
  { shirt: '#4a6fc0', pants: '#2f4376', cap: '#2f4376', hair: '#2b2230' },                   // the constable
  { shirt: SKIN, pants: '#3a3550', hair: '#241d28', bun: 1, wide: 1.5 },                     // a sumo wrestler
  { shirt: '#e8963f', pants: '#b56d2a', bald: 1 },                                           // the priest
  { shirt: '#f3f3f3', pants: '#3b4a7a', cap: '#ffd54a', hair: '#3a2a26' },                   // a schoolchild
  { beast: '#7a5236', ear: 'round', wide: 1.45 },                                            // a bear
  { shirt: '#4a4a5c', pants: '#33333f', hat: '#2a2a36', hair: '#6b6b74' },                   // the mayor
  { shirt: '#dd5a4b', pants: '#f0c23c', skin: '#e4604f', horn: 1, wide: 1.25 },              // an ogre
  { shirt: '#7cb86a', pants: '#5e9a52', skin: '#8fcb78', dish: 1 },                          // a kappa
  { shirt: '#c5ced8', pants: '#97a5b4', skin: '#c5ced8', box: 1 },                           // a robot
  { shirt: '#f4f4f8', pants: '#dcdce6', helmet: 1 },                                         // an astronaut
  { shirt: '#b7e08a', pants: '#8cc065', skin: '#c8ef9e', antenna: 1 },                       // no comment
];

/** One helper leaning back into the pull. Origin at the feet, h tall. */
export function puller(p, i, h, t, strain = 0) {
  const c = CREW[i % CREW.length], u = h / 100, { ctx } = p, skin = c.skin || SKIN, w = c.wide || 1;
  p.id('crew' + i);
  ctx.save();
  ctx.scale(u, u);
  ctx.rotate(-.2 - strain * (.07 + .05 * Math.sin(t * 13 + i)));
  const lw = 3.4 / Math.max(.45, u * 1.7);
  if (c.beast) {
    const b = c.beast, d = mix(b, INK, .5);
    p.fill(spline([[-13 * w, -56], [11 * w, -56], [14 * w, -26], [9 * w, -8], [-11 * w, -8], [-16 * w, -26]], true, 4), b, { under: d, gap: 5, w: 5.5 });
    for (const s of [-1, 1]) p.line([[s * 8 * w, -14], [s * 9 * w + 3, 0]], b, 9);
    p.line([[8 * w, -46], [27 * w, -44]], b, 8); p.line(spline([[-13 * w, -16], [-26 * w, -20], [-29 * w, -34]], false, 4), b, 6);
    for (const s of [-1, 1]) {
      if (c.ear === 'point') p.solid([[s * 15 - 6, -84], [s * 15 + 5, -84], [s * 16, -101]], b);
      else if (c.ear === 'round') p.dot(s * 14, -92, 7, b);
      else p.line([[s * 15, -86], [s * 22, -70]], d, 8);
    }
    p.fill(arc(0, -73, 20, 18, 0, TAU, 16), b, { under: d, gap: 5, w: 5.5 });
    p.dot(4, -76, 2.7, INK); p.dot(14, -76, 2.5, INK); p.fill(arc(11, -67, 8, 6, 0, TAU, 9), mix(b, '#ffffff', .55), { gap: 3, w: 3.6 }); p.dot(15, -69, 3, INK);
  } else {
    for (const s of [-1, 1]) { p.line([[s * 6 * w, -32], [s * 7 * w + 4, -3]], c.pants, 11); p.line([[s * 7 * w + 2, -2], [s * 7 * w + 9, -2]], '#6b4a38', 5); }
    p.fill(spline([[-11 * w, -62], [11 * w, -62], [14 * w, -34], [-14 * w, -34]], true, 3), c.shirt, { under: mix(c.shirt, INK, .45), gap: 5, w: 5.6 });
    if (c.shirt === SKIN) p.line([[-14 * w, -34], [14 * w, -34]], c.pants, 9);
    if (c.apron) p.fill(rect(-4, -54, 14, 24), c.apron, { gap: 4, w: 4.6 });
    p.line([[7 * w, -56], [18 * w, -48], [28 * w, -47]], c.shirt === '#fbf6ea' ? skin : c.shirt, 8); p.dot(28 * w, -47, 5, skin);
    if (c.box) p.fill(rect(-17, -96, 34, 32), skin, { under: '#7d8a98', gap: 5, w: 5.4 });
    else p.fill(arc(1, -78, 18, 17, 0, TAU, 16), skin, { under: mix(skin, INK, .35), gap: 5, w: 5.4 });
    if (c.hair) p.fill(spline([[-18, -76], [-17, -92], [0, -99], [16, -93], [18, -85], [4, -88], [-10, -84]], true, 3), c.hair, { gap: 4, w: 5 });
    if (c.bun) p.dot(-6, -101, 7, c.hair);
    if (c.band) p.line([[-17, -86], [18, -86]], c.band, 5);
    if (c.cap) { p.fill(spline([[-18, -86], [-14, -99], [2, -103], [16, -98], [19, -87]], true, 3), c.cap, { under: mix(c.cap, INK, .4), gap: 4, w: 5 }); p.line([[4, -86], [27, -85]], c.cap, 5); }
    if (c.hat) { p.fill(rect(-13, -118, 26, 24), c.hat, { under: INK, gap: 4, w: 5 }); p.line([[-22, -94], [23, -94]], c.hat, 5); }
    if (c.horn) for (const s of [-1, 1]) p.solid([[s * 9 - 4, -92], [s * 9 + 4, -92], [s * 10, -108]], '#fff0c0');
    if (c.dish) { p.line(arc(1, -93, 14, 4, 0, TAU, 12), '#e6f4ff', 5); p.solid([[14, -78], [28, -74], [14, -70]], '#f0c23c'); }
    if (c.helmet) p.line(arc(1, -79, 24, 23, 0, TAU, 20), '#ffffff', 5, { closed: true });
    if (c.antenna) for (const s of [-1, 1]) { p.line([[s * 6, -94], [s * 11, -110]], skin, 3.4); p.dot(s * 11, -112, 4.5, '#ffe36b'); }
    p.dot(6, -79, 2.6, INK); p.dot(15, -79, 2.4, INK);
    if (strain > .3) p.line([[7, -68], [15, -68]], '#7e2a2c', 3); else p.line(arc(11, -71, 4.4, 3.4, .3, 2.8, 5), '#7e2a2c', 2.6);
  }
  ctx.restore();
  return lw;
}

function rod(p, x0, y0, x1, y1, bend) {
  p.id('rod');
  const mx = lerp(x0, x1, .55), my = lerp(y0, y1, .55) - bend;
  const pts = spline([[x0, y0], [mx, my], [x1, y1]], false, 8);
  p.line(pts, '#5a3a2a', 5.4); p.line(pts, '#d9a45e', 3);
}

/** How long: hold on, hold on. s.hold 0..1 effort */
export function drawFight(p, L, s) {
  const t = s.t || 0, e = s.effort || 0, wy = L.top + L.th * .5, tw = L.tw, cx = L.cx + (s.dx || 0);
  const x0 = cx - tw * .5, x1 = cx + tw * .5;
  if (s.value > 0 && !(s.marks >= 1)) { // the sun goes over once every twelve hours
    const old = p.alpha; p.alpha = old * (1 - (s.marks || 0));
    const h = s.value % 24, q = (h % 12) / 12, x = lerp(x0 + tw * .06, x1 - tw * .06, q), y = wy - 8 - Math.sin(q * Math.PI) * L.th * .34, r = clamp(tw * .045, 13, 26), day = h < 12;
    p.id('fight-clock');
    for (let i = 1; i <= 11; i++) { const a = i / 12; p.dot(lerp(x0 + tw * .06, x1 - tw * .06, a), wy - 8 - Math.sin(a * Math.PI) * L.th * .34, 1.5, '#cdd8ff', .75); }
    p.fill(arc(x, y, r, r, 0, TAU, 16), day ? '#ffb84d' : '#ffeeb0', { under: day ? '#d9702e' : '#c9b070', gap: 2.8, w: 3.2 });
    if (day) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t; p.line([[x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3], [x + Math.cos(a) * r * 1.7, y + Math.sin(a) * r * 1.7]], '#ffcf6b', 2.2); }
    p.alpha = old;
  }
  p.id('fight-water');
  const sea = [[x0, wy]]; for (let i = 0; i <= 16; i++) sea.push([lerp(x0, x1, i / 16), wy + Math.sin(i * 1.4 + t * 2.2) * (2 + e * 4)]);
  const deep = L.th * .43;
  p.fill([...sea, [x1 - 18, wy + deep], [x0 + 18, wy + deep]], '#3f6cb8', { under: '#22397a', gap: 6, w: 6.5, ang: .03, a: .8, j: 4 });
  p.line(sea.slice(1), '#c4e0ff', 3.2);
  const sway = Math.sin(t * 4.3) * Math.sin(t * 1.7 + 1) * e, fx = cx + tw * (.2 + sway * .12), len = tw * .34, fy = wy + deep * .52;
  fish(p, fx, fy, len, { g: s.g, t: t * (1 + e), dir: sway > 0 ? 1 : -1, rot: sway * .3 });
  // boat and the man himself
  const bx = cx - tw * .22 + sway * 6, by = wy + 3, bw = tw * .32, tilt = e * .06 * Math.sin(t * 6) + e * .07;
  p.ctx.save(); p.ctx.translate(bx, by); p.ctx.rotate(tilt);
  const mh = clamp(L.th * .36, 62, 120);
  p.ctx.save(); p.ctx.translate(-bw * .02, -5); puller(p, 0, mh, t, e); p.ctx.restore();
  p.id('boat');
  p.fill([[-bw * .5, -bw * .13], [bw * .52, -bw * .15], [bw * .38, bw * .1], [-bw * .38, bw * .1]], '#b5804f', { under: '#5e3b28', gap: 4, w: 4.4, ang: .05 });
  p.line([[-bw * .5, -bw * .13], [bw * .52, -bw * .15]], '#e0b27c', 3.4);
  p.ctx.restore();
  const hx = bx + mh * .3, hy = by - mh * .5, tipx = cx + tw * (.12 + e * .04), tipy = wy - mh * (.95 - e * .32) + Math.sin(t * 21) * e * 4;
  rod(p, hx - mh * .12, hy + mh * .1, tipx, tipy, mh * (.18 + e * .4));
  const mouth = [fx + (sway > 0 ? 1 : -1) * len * .48, fy];
  p.id('line'); p.line(e > .2 ? [[tipx, tipy], [lerp(tipx, mouth[0], .5) + Math.sin(t * 40) * e * 1.5, lerp(tipy, mouth[1], .5)], mouth] : spline([[tipx, tipy], [tipx + 14, wy - 8], mouth], false, 5), '#f4f6ff', 1.5, { j: .3 });
  if (e > .1) {
    const r = rng(((t * 9) | 0) + 3); p.id('splash');
    for (let i = 0; i < 9; i++) { const a = -Math.PI * (.15 + r() * .7), d = (12 + r() * 30) * e; const sx = lerp(tipx, mouth[0], .62); p.line([[sx + Math.cos(a) * d * .5, wy + Math.sin(a) * d * .5], [sx + Math.cos(a) * d, wy + Math.sin(a) * d]], '#e4f2ff', 3); }
  }
}

/** How many: one more pair of hands for every tap. */
export function drawPull(p, L, s) {
  const t = s.t || 0, n = s.value || 0, tw = L.tw, cx = L.cx + (s.dx || 0), gy = L.top + L.th * .74;
  const x0 = cx - tw * .5, x1 = cx + tw * .5, bank = cx + tw * .27;
  p.id('bank');
  p.fill([[bank, gy + 4], [x1, gy + 4], [x1, gy + L.th * .2], [bank + 16, gy + L.th * .2]], '#3f6cb8', { under: '#22397a', gap: 6, w: 6.5, ang: .03, a: .8 });
  p.fill([[x0, gy], [bank + 6, gy], [bank + 18, gy + L.th * .2], [x0 + 14, gy + L.th * .2]], '#4f7f55', { under: '#263f37', gap: 6, w: 6.5, ang: .05, a: .8 });
  p.line([[bank + 6, gy + 3], [x1, gy + 3 + Math.sin(t * 2) * 2]], '#c4e0ff', 3);
  const e = s.effort || 0, front = bank - 22;
  const step = Math.min(tw * .115, tw * .7 / Math.max(1, n)), h = clamp(Math.min(L.th * .33, step * 2.7 + 16), 38, 104);
  // tail of something enormous
  const wob = Math.sin(t * 5) * (4 + e * 6);
  fish(p, cx + tw * .45, gy + 16 - wob * .4, tw * .3, { g: s.g, t: t * 1.6, dir: 1, rot: -1.05 + wob * .012 });
  if (n > 0) {
    rod(p, front + h * .12, gy - h * .42, bank + tw * .08, gy - h * .98 + wob * .5, h * .2 + e * 10);
    p.id('l2'); p.line([[bank + tw * .08, gy - h * .98 + wob * .5], [cx + tw * .4, gy - 6]], '#f4f6ff', 1.5, { j: .3 });
  }
  for (let i = n - 1; i >= 0; i--) {
    const born = s.born?.[i] ?? 0, k = clamp((t - born) * 5), pop = k < 1 ? .6 + .4 * k + Math.sin(k * Math.PI) * .3 : 1;
    p.ctx.save(); p.ctx.translate(front - i * step, gy + 1 + (i % 2) * 3); puller(p, i, h * pop, t, e); p.ctx.restore();
  }
}
