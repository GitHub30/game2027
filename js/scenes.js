// Every picture in the game, as a function of state. Nothing here changes the state.

import { TAU, clamp, ease, lerp, smooth } from './util.js';
import { arc } from './crayon.js';
import * as A from './art.js';
import * as N from './night.js';
import * as T from './tale.js';
import * as Q from './pictures.js';
import { cosmos } from './cosmos.js';

export const NIGHT = '#1a2448';
const HALO = '#1a2448';

/** Pixels per metre (or per second, or per helper) for the thing being told. */
export const unitOf = (L, tale) => tale.scale * (tale.kind === 'L' ? L.tw : tale.kind === 'H' ? L.th : 1);
/** Where the middle of the telling is tonight; it never sits in quite the same place. */
export const middle = (L, tale) => L.cx + (tale?.off || 0) * L.W;

const REST = [[-15, -1], [15, -1]];

/** Rough width of a line of text in ems. */
export const ems = str => [...str].reduce((n, c) => n + (c.charCodeAt(0) < 0x2000 ? .58 : 1), 0);

// ───────────────────────────────────────────── what is being told

function tag(p, L, tale, x, y, size, side = 0) {
  if (!tale.tag || !(tale.tagQ > 0)) return;
  const q = tale.tagQ, half = ems(tale.tag) * size * .5 + 8, small = size * .56, more = tale.note ? ems(tale.note) * small : 0;
  p.id('tag');
  if (side) { // number and change on one line
    const X = L.cx - (more ? (more + 12) / 2 : 0);
    p.text(tale.tag, X, y, size * q, '#fff4cf', { halo: HALO, rot: -.02 });
    if (more) p.text(tale.note, X + half + 8, y + size * .12, small * q, tale.noteC, { halo: HALO, align: 'left' });
    return;
  }
  const X = clamp(x, half + 8, L.W - half - 8);
  p.text(tale.tag, X, y, size * q, '#fff4cf', { halo: HALO, rot: -.03 });
  if (more) p.text(tale.note, X, y + size * .95, small * q, tale.noteC, { halo: HALO });
}

/** Draws the telling and returns where Grandpa's hands should be. */
function telling(p, L, tale, t, g) {
  const unit = unitOf(L, tale), cx = middle(L, tale), v = tale.value, o = { ...tale, unit, dx: cx - L.cx, t, g };
  const old = p.alpha, size = clamp(L.tall ? L.W * .1 : L.H * .072, 26, 58);
  const local = (x, y) => [(x - L.gx) / L.cs, (y - L.bench) / L.cs];
  const half = ems(tale.tag || '') * size * .5, beside = cx - L.tw / 2 - half - 18;   // wide windows have room at the side
  p.alpha = old * (tale.a ?? 1);
  let hands, grip = false;
  if (tale.kind === 'L') {
    const len = v * unit, y = T.fishY(L, len);
    T.drawLength(p, L, o);
    if (tale.marks > 0) T.lengthMarks(p, L, o, tale.words);
    hands = [local(cx - len / 2, y + 8), local(cx + len / 2, y + 8)];
    const span = tale.marks > 0 ? 100 * Math.min(1.5, L.cs * .6) : 0;
    if (L.tall) tag(p, L, tale, cx, Math.max(L.top + size * .6, y - Math.max(len * .33, span) - size * 1.15), size);
    else {
      const x = cx - len / 2 - half - 34, lack = clamp((half + 8 - x) / size, 0, 1.4);
      tag(p, L, tale, x, y + size * (lack * 1.7 - .3), size);
    }
  } else if (tale.kind === 'H') {
    const y = L.floor - v * unit;
    T.drawHeight(p, L, o);
    if (tale.marks > 0) T.heightMarks(p, L, o, tale.words);
    hands = [null, local(cx + clamp(L.tw * .11, 26, 62), y)];
    tag(p, L, tale, L.tall ? 0 : beside, L.tall ? L.top + size * .7 : clamp(y, L.top + size, L.floor - size * 1.6), size);
  } else {
    const e = tale.effort || 0;
    if (tale.kind === 'T') T.drawFight(p, L, o); else T.drawPull(p, L, o);
    if (tale.marks > 0) T.gauge(p, L, tale, tale.words, L.tall ? L.top + size * 1.3 : L.top + L.th * .3 + size * 2.6);
    grip = true;
    hands = [[-4 + Math.sin(t * 23) * e * 1.6, -34 + Math.sin(t * 17) * e * 2.2], [8 + Math.sin(t * 23) * e * 1.6, -37 + Math.sin(t * 19) * e * 2.2]];
    if (L.tall) tag(p, L, tale, L.cx, L.top + size * .4, size, 1); else tag(p, L, tale, beside, L.top + L.th * .3, size);
  }
  p.alpha = old;
  const k = tale.arm ?? 1;
  if (k < 1) hands = hands.map((h, i) => h && [lerp(REST[i][0], h[0], k), lerp(REST[i][1], h[1], k)]);
  return { hands: k > .02 ? hands : null, grip: grip && k > .4 };
}

// ───────────────────────────────────────────── the two of them

/** Draws whoever is on the bench. Returns the height of the child's head on screen. */
export function people(p, L, s, t, { hands = null, grip = false } = {}) {
  const { ctx } = p, { cs, gx, kx, bench, W } = L, { gp, kid: k } = s;
  if (gp) {
    ctx.save(); ctx.translate(gx, bench); ctx.scale(cs, cs);
    A.grandpa(p, { old: s.year / 5, t, blink: t % 3.7 < .13, ...gp, hands: hands || gp.hands, grip: hands ? grip : gp.grip });
    ctx.restore();
  }
  if (!k) return bench - 80 * cs;
  const old = p.alpha, writing = k.arms === 'write';
  p.alpha = old * (k.a ?? 1);
  if (!writing && s.book !== false) N.notebook(p, Math.min(kx + 31 * cs, W - 20 * cs), bench - cs, cs);
  ctx.save(); ctx.translate(kx, bench); ctx.scale(cs, cs);
  const r = A.kid(p, { t, blink: (t + 1.3) % 4.1 < .13, ...k });
  ctx.restore();
  if (writing) N.notebook(p, kx - 1 * cs, bench - .5 * cs, cs * 1.05, { open: true });
  p.alpha = old;
  return bench + (r.head[1] - r.R) * cs;
}

/** Something said much too loudly to fit in a speech bubble. */
export function shout(p, L, o) {
  if (!o || !(o.q > 0)) return;
  const lines = o.text.split('\n'), widest = Math.max(...lines.map(ems));
  const size = Math.min(L.foot * .84 / lines.length / 1.05, L.W * .9 / widest, 64) * o.q, y0 = L.ground + (L.H - L.ground) * .5;
  p.id('shout' + o.text);
  lines.forEach((s, i) => p.text(s, L.cx, y0 + (i - (lines.length - 1) / 2) * size * 1.18, size, o.c || '#fff1c4', { halo: '#14281f', rot: -.025 }));
}

/** A ghost of a hand, showing what to do. */
function hint(p, L, h, tale, t) {
  if (!h || !(h.a > 0)) return;
  const { ctx } = p, q = ((t - h.t0) % 2.3) / 2.3, a = h.a * smooth(0, .12, q) * (1 - smooth(.8, .96, q)), old = p.alpha, cx = middle(L, tale), s = Math.max(1.5, L.cs);
  const hand = (x, y, side) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); A.openHand(p, 0, 0, side, '#fff1d6'); ctx.restore(); };
  p.alpha = old * a * .85;
  p.id('hint');
  if (h.kind === 'L') {
    const y = L.top + (L.headTop - L.top) * .62, d = 16 + ease.inOut(clamp(q / .7)) * L.tw * .27;
    p.line([[cx - d + 14, y], [cx + d - 14, y]], '#fff1d6', 2.4, { a: .6 });
    hand(cx - d, y, -1); hand(cx + d, y, 1);
  } else if (h.kind === 'H') {
    const y = L.floor - 14 - ease.inOut(clamp(q / .7)) * L.th * .42;
    p.line([[cx, L.floor - 8], [cx, y + 16]], '#fff1d6', 2.4, { a: .6 });
    hand(cx, y, 1);
  } else {
    const y = L.top + L.th * .84, beat = h.kind === 'N' ? (q * 3) % 1 : clamp(q / .75), down = h.kind === 'N' ? Math.sin(beat * Math.PI) : smooth(0, .15, q);
    const r = h.kind === 'N' ? 12 + beat * 22 : 14 + beat * 40;
    p.line(arc(cx, y - 14, r, r, 0, TAU, 20), '#fff1d6', 2.4, { closed: true, a: h.kind === 'N' ? 1 - beat : .8 });
    hand(cx, y + 12 - down * 12, 1);
  }
  p.alpha = old;
}

// ───────────────────────────────────────────── scenes

const nightBg = (p, L, s) => {
  N.nightSky(p, L, { year: s.year, moon: s.moon, seed: s.seed || 1, moonY: s.moonY });
  N.benchFront(p, L, { year: s.year });
};

function night(p, L, s, t) {
  const { tale } = s;
  N.smoke(p, L, t);
  const o = tale ? telling(p, L, tale, t, s.g) : {};
  const top = people(p, L, s, t, o);
  if (s.kid && s.flies > 0) { const old = p.alpha; p.alpha = old * (s.kid.a ?? 1); N.fireflies(p, L, s.flies, t, top); p.alpha = old; }
  hint(p, L, s.hint, tale, t);
  shout(p, L, s.shout);
}

function title(p, L, s, t) {
  const { W, H, cs } = L, lap = 13, n = Math.floor(t / lap), q = t % lap / lap, len = L.tw * [.1, .2, .38, .7][n % 4];
  N.smoke(p, L, t);
  const x = lerp(-len, W + len, q), y = lerp(L.headTop - 28 * cs, L.top + (L.headTop - L.top) * .52, (n % 4) / 3) + Math.sin(t * .9) * 10;
  A.fish(p, x, y, len, { g: [0, 1.4, 3.3, 6.6][n % 4], t, dir: 1 });
  const top = people(p, L, { ...s, kid: { ...s.kid, lookX: clamp((x - L.kx) / W * 3, -1, 1), lookY: -1 }, gp: { ...s.gp, look: clamp((x - L.gx) / W * 3, -1, 1) } }, t);
  N.fireflies(p, L, 3, t, top);
  Q.logo(p, W / 2, L.tall ? H * .135 : H * .19, L.tall ? Math.min(W * .235, H * .13) : Math.min(H * .21, W * .13), t, s.lang, s.a ?? 1);
}

/** One page of the notebook. */
function leaf(p, L, e, t) {
  const F = Q.pageFrame(L.W, L.H);
  if (!e || e.kind === 'blank') Q.lines(p, L.W, L.H);
  else if (e.kind === 'cover') Q.cover(p, L.W, L.H, e, 0);
  else if (e.kind === 'day0') Q.river(p, F, { left: 0, width: 150, t: 0, jump: .55, face: 'fluster', kidFace: 'wow' });
  else if (e.kind === 'last') Q.universe(p, F, t);
  else Q.entry(p, F, e.v, { s: e.s, n: e.n, t: 0, label: e.label });
}

const page = draw => ({ paper: Q.CREAM, vig: .12, fg: (p, L, s, t) => { draw(p, L, s, t); Q.turning(p, L.W, L.H, s.turn || 0); } });

export const SCENES = {
  blank: { paper: NIGHT },
  title: { paper: NIGHT, bg: nightBg, fg: title },
  night: { paper: NIGHT, key: s => `${s.year}|${s.moon}|${s.seed}`, bg: nightBg, fg: night },
  cosmos: { paper: NIGHT, bg: (p, L) => N.nightSky(p, L, { year: 5, moon: 0, glow: 1, seed: 9, land: false, horizon: L.H }), fg: cosmos },
  hall: { paper: '#f0dcb0', vig: .16, key: s => s.i, bg: (p, L, s) => Q.hall(p, L.W, L.H, s.i), fg: (p, L, s, t) => Q.hallPeople(p, L.W, L.H, { ...s, t }) },
  river: page((p, L, s, t) => Q.river(p, Q.storyFrame(L.W, L.H), { ...s, t })),
  ruler: page((p, L, s, t) => Q.ruler(p, Q.storyFrame(L.W, L.H), t)),
  you: page((p, L, s, t) => Q.portrait(p, L.W, L.H, s, t)),
  paper: page(() => {}),
  diary: page((p, L, s, t) => {
    const q = s.turn || 0, turning = q > 0 && q < 1;
    if (!turning) { leaf(p, L, q >= 1 ? s.next : s.entry, t); if (s.flower > 0) Q.flower(p, Q.pageFrame(L.W, L.H), s.flower); return; }
    const X = Q.sheetAt(L.W, q), { ctx } = p;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, Math.max(0, X), L.H); ctx.clip(); leaf(p, L, s.entry, t); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(X, 0, L.W - X, L.H); ctx.clip(); leaf(p, L, s.next, t); ctx.restore();
  }),
  end: page((p, L, s) => Q.graph(p, Q.endFrame(L.W, L.H), s.nights, { q: s.q, off: s.off })),
};
