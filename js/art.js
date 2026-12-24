// Everything that gets drawn: two people, one fish, and the places around them.
// All figures use local units with the origin at the seat (sitting) or feet (standing), y up = negative.

import { TAU, clamp, lerp, mix, ramp, smooth } from './util.js';
import { arc, spline, rect } from './crayon.js';

const SKIN = '#f0b990', SKIN2 = '#f7caa6', INK = '#33232a', WHITE = '#fbf6ea';

const flip = (pts, s) => (s < 0 ? pts.map(([x, y]) => [-x, y]) : pts);
const at = (pts, x, y) => pts.map(([a, b]) => [a + x, b + y]);

// ───────────────────────────────────────────── limbs

/** An arm that behaves normally within reach and stretches like taffy beyond it. */
function limb(p, S, H, { w = 8, len = 44, c = SKIN, side = 1, sleeve = null, sleeveLen = .42, bendUp = false }) {
  const dx = H[0] - S[0], dy = H[1] - S[1], d = Math.hypot(dx, dy) || .01;
  let pts;
  if (d < len) {
    const h = Math.sqrt(Math.max(0, (len / 2) ** 2 - (d / 2) ** 2));
    let nx = -dy / d, ny = dx / d;
    if ((nx * side < 0) !== bendUp) { nx = -nx; ny = -ny; }
    const E = [S[0] + dx / 2 + nx * h * .95, S[1] + dy / 2 + ny * h * .95];
    pts = spline([S, [lerp(S[0], E[0], .55), lerp(S[1], E[1], .55)], E, [lerp(E[0], H[0], .5), lerp(E[1], H[1], .5)], H], false, 4);
  } else {
    const sag = Math.min(26, (d - len) * .16);
    pts = spline([S, [S[0] + dx * .33 + side * sag * .7, S[1] + dy * .33 + sag * .55],
      [S[0] + dx * .7 + side * sag * .4, S[1] + dy * .7 + sag * .3], H], false, 7);
    w *= lerp(1, .72, smooth(len, len * 4, d));
  }
  p.line(pts, mix(c, INK, .55), w + 3.4, { j: .5 });
  p.line(pts, c, w, { j: .5 });
  if (sleeve) {
    const k = Math.max(2, Math.round(pts.length * sleeveLen));
    p.line(pts.slice(0, k), mix(sleeve, INK, .4), w + 4.8, { j: .4 });
    p.line(pts.slice(0, k), sleeve, w + 2, { j: .4 });
  }
  return pts;
}

export function openHand(p, x, y, side, c = SKIN, s = 1) {
  p.dot(x, y, 6.6 * s, mix(c, INK, .5));
  for (let i = 0; i < 4; i++) {
    const a = -Math.PI / 2 + (i - 1.5) * .34 - side * .12;
    p.line([[x + Math.cos(a) * 3 * s, y + Math.sin(a) * 3 * s], [x + Math.cos(a) * 11 * s, y + Math.sin(a) * 11 * s]], mix(c, INK, .5), 4.6 * s, { j: .3 });
  }
  p.line([[x, y], [x - side * 9 * s, y - 3 * s]], mix(c, INK, .5), 4.8 * s, { j: .3 });
  p.dot(x, y, 5.3 * s, c);
  for (let i = 0; i < 4; i++) {
    const a = -Math.PI / 2 + (i - 1.5) * .34 - side * .12;
    p.line([[x + Math.cos(a) * 3 * s, y + Math.sin(a) * 3 * s], [x + Math.cos(a) * 10.4 * s, y + Math.sin(a) * 10.4 * s]], c, 3 * s, { j: .3 });
  }
  p.line([[x, y], [x - side * 8.4 * s, y - 2.8 * s]], c, 3.2 * s, { j: .3 });
}

function fist(p, x, y, c = SKIN) {
  p.dot(x, y, 6.4, mix(c, INK, .5));
  p.dot(x, y, 5.2, c);
}

// ───────────────────────────────────────────── grandpa

/**
 * o.old   0..1  how many summers have worn on him
 * o.face  smile | tell | sweat | fluster | laugh | calm | sleep
 * o.hands [[x,y],[x,y]] targets in local units (screen-left hand first), or null for resting
 */
export function grandpa(p, o) {
  const old = o.old ?? 0, stand = !!o.stand;
  const T = lerp(47, 40, old) + (stand ? 2 : 0), R = 19.5;
  const face = o.face || 'smile';
  const legY = stand ? -44 : 0;
  const { ctx } = p;
  ctx.save();
  ctx.translate(0, legY);
  p.id('gp-legs');
  const pants = '#d5dfe8';
  for (const s of [-1, 1]) {
    if (stand) {
      p.fill(flip(spline([[2, -6], [19, -6], [18, 14], [16, 28], [6, 28], [3, 12]], true, 4), s), pants, { under: '#7f8fa8', gap: 3.2, w: 3.4 });
      p.line([[11 * s, 28], [11 * s, 39]], mix(SKIN, INK, .4), 10, { j: .3 });
      p.line([[11 * s, 28], [11 * s, 39]], SKIN, 7.4, { j: .3 });
    } else {
      p.fill(flip(spline([[1, -5], [20, -6], [22, 6], [20, 25], [8, 25], [5, 8]], true, 4), s), pants, { under: '#7f8fa8', gap: 3.2, w: 3.4 });
      p.line([[14 * s, 25], [14 * s, 38]], mix(SKIN, INK, .4), 10, { j: .3 });
      p.line([[14 * s, 25], [14 * s, 38]], SKIN, 7.4, { j: .3 });
    }
    const fx = (stand ? 11 : 14) * s;
    p.line([[fx - 9, 42.5], [fx + 9, 42.5]], '#a86f41', 5, { j: .4 });
    p.line([[fx - 5, 39], [fx, 36.5], [fx + 5, 39]], '#d8563f', 2.4, { j: .3 });
  }

  // torso: undershirt and belly-warmer
  p.id('gp-body');
  const lean = o.lean || 0;
  const body = spline([[-13, -T - 1], [13, -T - 1], [20, -T + 6], [21, -14], [19, 0], [-19, 0], [-21, -14], [-20, -T + 6]], true, 4)
    .map(([x, y]) => [x + lean * -y / T, y]);
  p.fill(body, WHITE, { under: '#a9a6b4', gap: 3, w: 3.3, ang: -1.1 });
  for (const s of [-1, 1]) {
    p.fill(at(flip([[12, -T], [20, -T + 4], [21, -T + 17], [16, -T + 13]], s), lean, 0), SKIN, { under: '#b07c5e', gap: 2.6, w: 3 });
  }
  const mk = rect(-21, -20, 42, 17);
  p.fill(mk, '#cf9f63', { under: '#8a6238', gap: 3, w: 3.2, ang: 0 });
  for (let x = -17; x <= 17; x += 5.6) p.line([[x, -19], [x, -4]], '#a57440', 1.2, { a: .8, j: .4 });

  // head
  const hx = lean * 1.6 + (o.tilt || 0) * 4, hy = -T - 15 + old * 2;
  const hands = o.hands || [null, null], armsFirst = !hands.some(h => h && h[1] - legY < hy);
  const arms = () => {
    p.id('gp-arms');
    const S = s => [s * 17 + lean, -T + 6];
    for (const [i, s] of [[0, -1], [1, 1]]) {
      if (hands[i]) {
        const [x, y] = hands[i];
        limb(p, S(s), [x, y - legY], { side: s, len: o.grip ? 50 : 58, w: 7.8 });
        if (o.grip) fist(p, x, y - legY); else openHand(p, x, y - legY, s);
      } else {
        const H = stand ? [s * 23, -8] : [s * 15, -1];
        limb(p, S(s), H, { side: s, len: Math.hypot(H[0] - S(s)[0], H[1] - S(s)[1]) * 1.035, w: 7.6 });
        fist(p, ...H);
      }
    }
  };
  if (armsFirst) arms();

  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate((o.tilt || 0) * .12);
  p.id('gp-head');
  const hair = '#f7f4ee';
  for (const s of [-1, 1]) {
    p.dot(s * 19.5, 1, 5.4, mix(SKIN, INK, .3)); p.dot(s * 19.5, 1, 4, SKIN);
  }
  p.fill(arc(0, 0, R, 18.4), SKIN, { under: '#bd8464', gap: 2.7, w: 3.1 });
  p.line(arc(0, 0, R + .3, 18.6), '#8d5946', 1.5, { a: .75, j: .5 });
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    const y = -9 + i * 3.6;
    p.line([[s * (17.2 + i * .5), y], [s * (23 + (i % 2) * 2.5), y - 1 + (i % 3)]], hair, 3.4, { j: .8 });
  }
  p.line([[-2, -18], [-4, -23], [0, -25]], hair, 1.5); p.line([[3, -18.4], [4, -24]], hair, 1.4);
  p.line(arc(-6, -10, 6, 3.4, 3.5, 4.7, 5), '#fff3df', 2.2, { a: .8 });
  // brows
  const lift = { tell: -4, wow: -4, fluster: -6, sweat: -2, laugh: -2, calm: 1, sleep: 1 }[face] ?? 0;
  for (const s of [-1, 1]) {
    const tilt = face === 'sweat' || face === 'fluster' ? -2 : face === 'tell' ? 1.6 : .6;
    p.line([[s * 3.6, -6.4 + lift + tilt * .3], [s * 8, -8.6 + lift], [s * 13, -6 + lift + tilt * -.4]], hair, 4.2, { j: .9 });
  }
  // eyes
  const lk = (o.look || 0) * 1.6;
  if (o.blink && (face === 'tell' || face === 'sweat')) {
    for (const s of [-1, 1]) p.line([[s * 8 - 3.4, 0], [s * 8 + 3.4, 0]], INK, 1.9, { j: .2 });
  } else if (face === 'tell') {
    for (const s of [-1, 1]) { p.dot(s * 8 + lk, -.6, 2.7, INK); p.dot(s * 8 + lk - .8, -1.6, .9, '#fff'); }
  } else if (face === 'sweat') {
    for (const s of [-1, 1]) p.dot(s * 8 + 1.8 + lk, 0, 2, INK);
  } else if (face === 'fluster') {
    for (const s of [-1, 1]) { p.dot(s * 8, -.4, 5, '#fff'); p.line(arc(s * 8, -.4, 5), INK, 1.2, { j: .4 }); p.dot(s * 8 + 1, 0, 1.3, INK); }
  } else if (face === 'laugh') {
    for (const s of [-1, 1]) p.line([[s * 11.6, -3], [s * 5.4, -.4], [s * 11.6, 2]], INK, 1.9, { j: .3 });
  } else if (face === 'calm' || face === 'sleep') {
    for (const s of [-1, 1]) p.line(arc(s * 8, -2.2, 3.8, 3, .3, Math.PI - .3, 7), INK, 1.8, { j: .2 });
  } else {
    for (const s of [-1, 1]) p.line(arc(s * 8, 1.4, 4, 3.6, Math.PI + .25, TAU - .25, 7), INK, 1.9, { j: .2 });
  }
  for (const s of [-1, 1]) p.line([[s * 13.6, -.6], [s * 16.6, -1.8]], '#a86d54', 1.1, { a: .8 });
  for (const s of [-1, 1]) p.fill(arc(s * 12.4, 6, 4, 2.8, 0, TAU, 10), '#ee8a72', { gap: 2, w: 2, a: .55 });
  // mouth under moustache
  const talk = o.talk ? (Math.sin(o.talk * 19) > 0 ? 1 : .35) : 1;
  if (face === 'tell' || face === 'laugh') {
    const m = arc(0, 12.6, 6.2, face === 'laugh' ? 5.4 : 4.6 * talk + .8, 0, TAU, 14);
    p.solid(m, '#7e2a2c'); p.line(m, INK, 1.2, { j: .3 });
  } else if (face === 'sweat' || face === 'fluster') {
    p.line([[-5, 13], [-2.4, 11.8], [0, 13.4], [2.6, 12], [5, 13.2]], '#7e2a2c', 1.8, { j: .3 });
  } else {
    p.line(arc(0, 9.4, 6, 4.6, .3, Math.PI - .3, 8), '#7e2a2c', 1.8, { j: .3 });
  }
  for (const s of [-1, 1]) {
    p.fill(flip(spline([[0, 4.6], [6, 5], [13.4, 10.6], [8.4, 11.4], [0, 9.6]], true, 3), s), hair, { under: '#c9c4c4', gap: 2, w: 2.3, ang: .5 * s });
  }
  p.dot(0, 3.4, 5, '#c9765c'); p.dot(-.2, 3, 4.1, '#e58f70'); p.dot(-1.4, 1.6, 1.1, '#ffd9bd');
  if (face === 'sweat' || face === 'fluster') {
    const y = -12 + ((o.t || 0) * 9 % 9);
    p.line([[17, y - 4], [15.6, y]], '#bfe6ff', 3, { j: .2 }); p.dot(15.4, y + 1, 2.4, '#bfe6ff');
  }
  if (old > .85) p.line([[-9, 7], [-10.5, 10]], '#a86d54', 1, { a: .7 });
  ctx.restore();
  if (!armsFirst) arms();
  // the towel around his neck
  p.id('gp-towel');
  p.line(spline([[-13, -T + 6 + legY * 0], [-8, -T + 1], [0, -T + 3.4], [8, -T + 1], [13, -T + 6]], false, 4), '#8fc1de', 5.4, { j: .6 });
  p.line([[-11, -T + 5], [-12, -T + 19]], '#8fc1de', 5.2); p.line([[11, -T + 5], [12, -T + 17]], '#8fc1de', 5.2);
  p.line([[-14, -T + 15], [-9.6, -T + 15.4]], '#f7fbff', 1.6); p.line([[9.6, -T + 13], [14, -T + 13.4]], '#f7fbff', 1.6);
  ctx.restore();
  return { head: [hx, hy + legY] };
}

// ───────────────────────────────────────────── the grandchild, five to twenty-eight

const KID = {
  5: { T: 24, R: 17.5, G: 24, shirt: '#e4533f', pants: '#e0b154', w: 12 },
  7: { T: 28, R: 17.5, G: 28, shirt: '#f3c43c', pants: '#5b7fb5', w: 13 },
  9: { T: 33, R: 17, G: 33, shirt: '#4ea577', pants: '#c9a46c', w: 14 },
  12: { T: 40, R: 17, G: 39, shirt: '#6fb7dc', pants: '#8b8fb0', w: 14.5 },
  15: { T: 46, R: 16.5, G: 42, shirt: '#a7a3b8', pants: '#6a7396', w: 16 },
  28: { T: 51, R: 16, G: 43, shirt: '#f3ead2', pants: '#7d86a8', w: 16.5 },
};

/** Total height in local units, for the marks on the pillar. */
export const kidHeight = age => { const k = KID[age]; return k.T + k.G + k.R * 1.9 + (age > 9 ? 4 : 0); };

/**
 * o.age, o.face: look | ask | think | wow | meh | doubt | sleep | smile | phone | tear | grin
 * o.q 0..1: how narrow the eyes have become while thinking it over
 * o.arms: rest | up | phone | write | fold
 */
export function kid(p, o) {
  const k = KID[o.age], { T, R, G, w } = k, stand = !!o.stand, face = o.face || 'look', q = o.q || 0;
  const { ctx } = p, legY = stand ? -G : 0, age = o.age;
  const shoe = age < 9 ? '#e9e2d0' : age < 15 ? '#f0f0f0' : '#dcdcea';
  ctx.save();
  ctx.translate(0, legY);
  // legs
  p.id('kid-legs' + age);
  const swing = !stand && age <= 9 ? Math.sin((o.t || 0) * 2.4) * 2.4 : 0;
  for (const s of [-1, 1]) {
    const lx = w * .5 * s, sw = swing * s, kneeY = stand ? G * .45 : 5, ankle = G - 3;
    const long = age >= 12;
    p.line([[lx, kneeY - 6], [lx + sw * .4, G * .6], [lx + sw, ankle]], mix(long ? k.pants : SKIN2, INK, .45), long ? 11.5 : 9, { j: .3 });
    p.line([[lx, kneeY - 6], [lx + sw * .4, G * .6], [lx + sw, ankle]], long ? k.pants : SKIN2, long ? 9 : 6.4, { j: .3 });
    p.line([[lx - 4 + sw, ankle + 1.5], [lx + 4.6 * (s > 0 ? 1.3 : .8) + sw, ankle + 1.5]], shoe, 5, { j: .4 });
    p.fill(flip(spline([[0, -5], [w * 1.02, -5], [w * 1.06, 5], [w * .96, stand ? G * .42 : 11], [2.4, stand ? G * .42 : 11], [1.6, 3]], true, 3), s), k.pants, { under: mix(k.pants, INK, .45), gap: 2.8, w: 3 });
  }
  if (age === 7) { p.line([[-w * .5 - 3, G * .5], [-w * .5 + 3, G * .5 + 1]], '#fff2dc', 3.4, { j: .3 }); }

  // torso
  p.id('kid-body' + age);
  const sh = w * .92;
  const body = spline([[-sh * .6, -T - .5], [sh * .6, -T - .5], [sh + 1, -T + 5], [w + 1, -4], [w, 2], [-w, 2], [-w - 1, -4], [-sh - 1, -T + 5]], true, 4);
  p.fill(body, k.shirt, { under: mix(k.shirt, INK, .42), gap: 2.8, w: 3.1, ang: -1 });
  if (age === 5) {
    const st = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.6 : 6; st.push([Math.cos(a) * r, -T * .5 + Math.sin(a) * r]); }
    p.solid(st, '#ffe27a');
  } else if (age === 7) {
    for (let y = -T + 8; y < 0; y += 7) p.line([[-w, y], [w, y]], '#fffaf0', 2.6, { j: .5 });
  } else if (age === 9) {
    p.text('9', 0, -T * .48, 17, '#fff6dd');
  } else if (age === 12) {
    p.line([[-5, -T + 1], [0, -T + 7], [5, -T + 1]], '#fdfdfd', 2.4); p.line([[0, -T + 7], [0, -T + 15]], '#fdfdfd', 1.6);
  } else if (age === 15) {
    p.line([[-4, -T + 6], [-5, -T + 19]], '#f5f1fb', 1.6); p.line([[4, -T + 6], [5, -T + 17]], '#f5f1fb', 1.6);
    p.fill(spline([[-w * .6, -17], [w * .6, -17], [w * .72, -6], [-w * .72, -6]], true, 3), mix(k.shirt, INK, .2), { gap: 2.8, w: 2.8 });
  } else {
    p.line([[0, -T + 4], [0, 0]], '#cbbf9f', 1.4); for (let y = -T + 10; y < -4; y += 9) p.dot(0, y, 1.1, '#a99b78');
    p.line([[-7, -T], [0, -T + 7], [7, -T]], '#fffdf4', 2.8);
  }

  const hy = -T - R * .9 + (o.nod || 0) * 2.4, hx = (o.tilt || 0) * 3;
  // arms
  const drawArms = () => {
    p.id('kid-arms' + age);
    const S = s => [s * sh, -T + 6], sl = { w: age < 12 ? 5.6 : 6, c: SKIN2, sleeve: k.shirt, sleeveLen: age === 15 || age === 28 ? .8 : .4 };
    const arms = o.arms || 'rest';
    for (const s of [-1, 1]) {
      let H;
      if (arms === 'up') H = [s * (sh + 9 + Math.sin((o.t || 0) * 11 + s) * 2), -T - R * 1.5];
      else if (arms === 'phone') H = [s * 4 + 1, -T * .5];
      else if (arms === 'write') H = s > 0 ? [5 + Math.sin((o.t || 0) * 17) * 3, -5] : [-7, -3];
      else if (arms === 'fold') H = [-s * 7, -T * .42 + (s > 0 ? 2 : -1)];
      else if (arms === 'cheek') H = s > 0 ? [R * .72, hy + R * .62] : [-w * .7, -1];
      else H = [s * w * .62, 0];
      limb(p, S(s), H, { ...sl, side: s, len: Math.hypot(H[0] - S(s)[0], H[1] - S(s)[1]) * (arms === 'rest' ? 1.03 : 1.1) });
      p.dot(H[0], H[1], 4.2, mix(SKIN2, INK, .4)); p.dot(H[0], H[1], 3.3, SKIN2);
    }
    if (arms === 'phone') {
      p.solid(rect(-3.5, -T * .5 - 10, 9, 14), '#23212e'); p.solid(rect(-2.4, -T * .5 - 8.8, 6.8, 11.4), '#cfeaff');
    }
  };
  if (o.arms !== 'up') drawArms();

  // head
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate((o.tilt || 0) * .14);
  p.id('kid-head' + age);
  const hairC = '#5a3a2d', hairL = '#8d6048';
  if (age === 15) { p.line(arc(0, 6, R + 1, 13, .5, Math.PI - .5, 10), '#e8e8f4', 4); }
  for (const s of [-1, 1]) { p.dot(s * R * .98, 2, 4.2, mix(SKIN2, INK, .35)); p.dot(s * R * .98, 2, 3.1, SKIN2); }
  // back hair
  const hw = R + 1.8;
  if (age !== 9) p.fill(spline([[-hw, 5], [-hw - .6, -8], [-R * .6, -R - 2.4], [0, -R - 4], [R * .6, -R - 2.4], [hw + .6, -8], [hw, 5]], true, 5), hairC, { under: '#33211c', gap: 2.6, w: 3.2, vary: .16 });
  p.fill(arc(0, 0, R, R * .97), SKIN2, { under: '#c78f70', gap: 2.6, w: 3 });
  p.line(arc(0, 0, R + .2, R * .97 + .2, .35, Math.PI - .35, 14), '#a56e58', 1.4, { a: .8, j: .4 });
  // fringe
  const fringe = {
    5: [[-R - .6, 0], [-R * .98, -9], [-R * .55, -R], [0, -R - 2.6], [R * .55, -R], [R * .98, -9], [R + .6, 0], [R * .7, -5], [R * .3, -5.4], [0, -4.8], [-R * .35, -5.4], [-R * .7, -5]],
    7: [[-R - .6, -1], [-R * .98, -10], [-R * .5, -R - 1], [2, -R - 3.4], [R * .6, -R], [R * .98, -9], [R + .6, 1], [R * .7, -6], [R * .4, -4], [R * .1, -8], [-R * .2, -4.6], [-R * .5, -8], [-R * .75, -4.6]],
    12: [[-R - .6, 1], [-R * .98, -10], [-R * .5, -R - 1], [0, -R - 3], [R * .6, -R], [R * .98, -9], [R + .6, 1], [R * .82, -5], [R * .35, -9.6], [-R * .1, -7], [-R * .45, -3.6], [-R * .8, -4]],
    15: [[-R - .8, 4], [-R, -10], [-R * .5, -R - 1.4], [2, -R - 4], [R * .7, -R + 1], [R + .4, -8], [R + 1, 3], [R * .8, -5], [R * .5, -10], [R * .1, -8.4], [-R * .25, -2.4], [-R * .6, 1.4], [-R * .85, 1]],
    28: [[-R - .8, 2], [-R, -10], [-R * .5, -R - 1.4], [0, -R - 3.4], [R * .6, -R], [R, -9], [R + .8, 2], [R * .84, -6], [R * .42, -10.4], [R * .2, -11.4], [-R * .25, -8], [-R * .8, -5]],
  }[age];
  if (fringe) {
    p.fill(spline(fringe, true, 3), hairC, { under: '#3b2620', gap: 2.4, w: 3, ang: 1.1, vary: .18 });
    p.line(arc(-1, -5, R * .72, R * .72, 3.75, 4.9, 7), hairL, 2.4, { a: .85 });
  }
  if (age === 9) {
    p.fill(spline([[-R - .8, -4], [-R, -11], [-R * .5, -R - 2.4], [0, -R - 4], [R * .5, -R - 2.4], [R, -11], [R + .8, -4]], true, 4), '#3f6fb4', { under: '#24406e', gap: 2.6, w: 3 });
    p.fill(spline([[-R * .95, -6], [0, -9.6], [R * .95, -6], [R * .72, -1.8], [0, -4.4], [-R * .72, -1.8]], true, 4), '#5a8ed6', { under: '#2d5189', gap: 2.2, w: 2.6, ang: 0 });
    p.dot(0, -R + 2.4, 4.2, '#fff8e6'); p.dot(0, -R - 3.6, 1.6, '#5a8ed6');
    for (const s of [-1, 1]) p.line([[s * (R - .4), -3], [s * (R + 1.2), 4]], hairC, 3.2);
  }
  // face
  const lx = (o.lookX ?? 0) * 1.7, ly = (o.lookY ?? 0) * 1.5, ex = R * .39, ey = 2.2;
  const eye = (s, h = 1) => {
    const x = s * ex + lx, y = ey + ly;
    if (h <= .12) { p.line([[x - 3, y], [x + 3, y]], INK, 1.8, { j: .2 }); return; }
    p.solid(arc(x, y, 2.35, 3.2 * h, 0, TAU, 12), INK);
    if (h > .5) p.dot(x - .7, y - 1.3 * h, .95, '#fff');
  };
  const lid = (s, drop) => p.line([[s * ex - 4 + lx, ey - 3.2 + drop], [s * ex + 4 + lx, ey - 3.2 + drop]], INK, 1.9, { j: .2 });
  const brow = (s, y, tilt) => p.line([[s * (ex - 3.4), y + tilt], [s * (ex + 3.6), y - tilt]], hairC, 2.1, { j: .3 });
  const by = age === 9 ? -1.2 : -4.4;
  const closed = o.blink && ['look', 'ask', 'think'].includes(face);
  const talk = o.talk ? (Math.sin(o.talk * 23) > -.2 ? 1 : .3) : 1;
  let mouth = null;
  if (face === 'wow') {
    for (const s of [-1, 1]) {
      const x = s * ex, st = [];
      for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4, r = i % 2 ? 1.9 : 5.4; st.push([x + Math.cos(a) * r, ey - .4 + Math.sin(a) * r]); }
      p.dot(x, ey - .4, 5, INK); p.solid(st, '#ffe36b'); p.dot(x, ey - .4, 1.4, '#fff');
    }
    mouth = arc(0, 10, 5.4, 4.6, 0, TAU, 14);
  } else if (face === 'doubt') {
    for (const s of [-1, 1]) { p.solid(arc(s * ex + 1.2, ey + .8, 2.4, 2.1, 0, TAU, 10), INK); lid(s, 2.2); }
    brow(-1, by - .6, .4); brow(1, by - 3.2, -1.4);
    p.line([[-4.6, 11.4], [-1, 9], [4.6, 11]], '#8c3434', 1.9, { j: .3 });
  } else if (face === 'meh') {
    for (const s of [-1, 1]) { p.solid(arc(s * ex, ey + .6, 2.2, 2.3, 0, TAU, 10), INK); lid(s, 1.2); }
    p.line([[-3.6, 10], [3.6, 10]], '#8c3434', 1.8, { j: .3 });
  } else if (face === 'sleep') {
    for (const s of [-1, 1]) p.line(arc(s * ex, ey - 1, 3.6, 2.8, .3, Math.PI - .3, 7), INK, 1.8, { j: .2 });
    p.dot(0, 9.6, 1.7, '#8c3434');
  } else if (face === 'smile' || face === 'tear' || face === 'grin') {
    for (const s of [-1, 1]) p.line(arc(s * ex, ey + 1.6, 3.7, 3.6, Math.PI + .25, TAU - .25, 7), INK, 1.9, { j: .2 });
    p.line(arc(0, 6.4, 4.8, 4.2, .25, Math.PI - .25, 8), '#8c3434', 1.9, { j: .3 });
    if (face === 'tear') for (const s of [-1, 1]) {
      const d = ((o.t || 0) * .33 + (s > 0 ? .45 : 0)) % 1;
      p.line([[s * (ex + 2.4), ey + 2.4], [s * (ex + 3.4), ey + 2.4 + d * 9]], '#cfeeff', 1.7, { a: .9, j: .2 }); p.dot(s * (ex + 3.4), ey + 3 + d * 9, 1.8, '#dff4ff');
    }
  } else if (face === 'phone') {
    for (const s of [-1, 1]) { p.solid(arc(s * ex - .4, ey + 1.8, 2.2, 2, 0, TAU, 10), INK); lid(s, 2.6); }
    p.line([[-3, 10.2], [3, 9.8]], '#8c3434', 1.7, { j: .3 });
  } else {
    const h = closed ? 0 : face === 'think' ? 1 - q * .62 : 1;
    for (const s of [-1, 1]) { eye(s, h); if (face === 'think' && q > .12) lid(s, q * 2.6); }
    if (face === 'think') { brow(-1, by + q * 1.4, q); brow(1, by - q * 2.2, q * -.9); }
    if (face === 'ask') mouth = arc(0, 9.6, 3.6, 3.4 * talk + .5, 0, TAU, 12);
    else if (face === 'think') p.line([[-3, 10], [3, 10 - q]], '#8c3434', 1.8, { j: .3 });
    else p.line(arc(0, 7.4, 3.6, 2.8, .3, Math.PI - .3, 7), '#8c3434', 1.8, { j: .3 });
  }
  if (mouth) {
    p.solid(mouth, '#8a2f33');
    if (face === 'wow') { p.solid(arc(0, 12.4, 3.2, 1.8, 0, TAU, 10), '#e8786f'); if (age === 5 || age === 9) p.solid(rect(-3, 5.9, 6, 1.6), '#fff'); if (age === 7) p.solid(rect(-3.2, 5.9, 2.6, 1.8), '#fff'); }
    p.line(mouth, INK, 1.1, { j: .3 });
  }
  if (face !== 'phone' && age < 28) for (const s of [-1, 1]) p.fill(arc(s * R * .66, 7, 3.6, 2.5, 0, TAU, 9), '#ef8272', { gap: 1.9, w: 2, a: .6 });
  p.line([[-.4, 5], [.6, 6]], '#c17f63', 1.3, { a: .8, j: .2 });
  ctx.restore();
  if (o.arms === 'up') drawArms();
  ctx.restore();
  return { head: [hx, hy + legY], R };
}

// ───────────────────────────────────────────── the fish

const FISH_BODY = [[0, '#b4d0dc'], [.45, '#dccfae'], [.95, '#f3ad66'], [1.7, '#ef7f4c'], [3.4, '#e75a3b'], [5, '#ee9438'], [6.6, '#f1bd47'], [9, '#8fd8c2'], [16, '#5f8fe6'], [34, '#5a5fd0'], [56, '#4a4bb4']];
const FISH_FIN = [[0, '#93b7cb'], [.45, '#e6bd8f'], [.95, '#f8b877'], [1.7, '#f8a95f'], [3.4, '#f7b94f'], [5, '#f4d35e'], [6.6, '#7fd1c7'], [9, '#e9b7ff'], [16, '#f7c6ff'], [34, '#9fe0ff'], [56, '#cfd6ff']];

const k01 = g => clamp((g - 6) / 3);

/** "How much has this story grown": natural log of today's size over the real fish. */
export const growth = metres => Math.log(Math.max(.2, metres) / .2);

/**
 * L: length on screen, o.g: growth, o.t: time, o.bend: arch of a leaping body,
 * o.dir: -1 head to the left, o.tail: extra fin flourish 0..1
 */
export function fish(p, x, y, L, o = {}) {
  const g = o.g ?? 0, t = o.t || 0, dir = o.dir ?? -1, bend = o.bend || 0;
  const fl = clamp(g / 7) + (o.tail || 0);
  const swim = o.still ? 0 : .02 + .012 * fl;
  const { ctx } = p;
  // body space (u: 0 nose → 1 tail tip, v: height in body lengths) → screen
  const P = (u, v) => {
    let X = (u - .5) * L, Y = v * L + Math.sin(u * 5.2 - t * 5) * swim * L * Math.max(0, u) ** 1.7;
    if (bend) {
      const R = L / bend, a = (u - .5) * bend;
      X = Math.sin(a) * (R - Y); Y = R - Math.cos(a) * (R - Y);
    }
    return [X * -dir, Y];
  };
  const M = pts => pts.map(([u, v]) => P(u, v));
  const lw = clamp(L * .011, 1.1, 4.4), gap = clamp(L * .017, 1.9, 6.5), hw = gap * 1.08;
  const body = ramp(FISH_BODY, g), fin = ramp(FISH_FIN, g), line = o.line || mix(mix(body, INK, .62), '#eef2ff', smooth(9, 18, g) * .85), belly = mix(body, WHITE, .72);
  const fat = 1 - .12 * smooth(4, 8, g);
  ctx.save();
  ctx.translate(x, y);
  if (o.rot) ctx.rotate(o.rot);
  p.id((o.name || 'fish') + 'fin');

  const finShape = (pts, rays, c = fin, a = .82) => {
    const poly = M(spline(pts, true, 4));
    p.solid(poly, mix(c, '#1a2040', .35), o.ghost ? 0 : 1);
    p.fill(poly, c, { gap, w: hw, a, ang: -.2 });
    p.line(poly, mix(c, INK, .45), lw * .75, { closed: true, a: .8, j: lw * .4 });
    for (const [a0, b0] of rays) p.line(M([a0, b0]), mix(c, WHITE, .5), lw * .6, { a: .7, j: lw * .3 });
  };
  const wv = (k, amp = 1) => Math.sin(t * 3.1 + k) * .012 * amp * (o.still ? 0 : 1);
  // tail: this is the part of the story that keeps growing
  const s = .13 + .2 * fl, drape = .1 * fl;
  const nLobe = fl > .52 ? 2 : 1;
  for (let i = nLobe - 1; i >= 0; i--) {
    const e = 1 - i * .06, q = s * (1 + i * .42);
    finShape([[.755, -.03], [.82, -.05 - q * .45], [e - .03, -q + wv(0)], [e + .015, -q * .82 + drape + wv(1, 1 + fl * 3)],
      [.945 - .04 * fl, -.02 + wv(2)], [.945 - .04 * fl, .02 + wv(2)], [e + .015, q * .82 + drape + wv(3, 1 + fl * 3)], [e - .03, q + wv(4)], [.82, .05 + q * .45], [.755, .03]],
      [[[.8, -.03], [.95, -q * .72]], [[.81, -.012], [.96, -q * .4 + drape * .5]], [[.81, .012], [.96, q * .4 + drape * .5]], [[.8, .03], [.95, q * .72]]],
      i ? mix(fin, '#ffffff', .25) : fin);
  }
  // dorsal, belly fins
  const d = .075 + .17 * fl;
  finShape([[.26, -.13], [.33, -.14 - d], [.45, -.145 - d * (.8 + .25 * fl) + wv(5)], [.6 + .07 * fl, -.1 - d * (.35 + .55 * fl) + wv(6, 1 + fl)], [.6, -.09]],
    [[[.36, -.13], [.38, -.13 - d * .8]], [[.45, -.125], [.48, -.125 - d * .72]], [[.53, -.11], [.57, -.11 - d * .5]]]);
  finShape([[.56, .1], [.61, .13 + d * .55], [.69 + .06 * fl, .12 + d * (.5 + .5 * fl) + wv(7, 1 + fl)], [.68, .065]], [[[.61, .1], [.65, .1 + d * .5]]]);

  // body
  p.id((o.name || 'fish') + 'body');
  const outline = spline([[0, .012], [.045, -.055], [.13, -.105 * fat], [.27, -.142 * fat], [.42, -.138 * fat], [.6, -.09], [.78, -.036], [.8, 0], [.78, .036], [.6, .085], [.42, .135 * fat], [.27, .142 * fat], [.13, .108 * fat], [.045, .068]], true, 5);
  const B = M(outline);
  p.solid(B, mix(body, '#1b1838', .35), o.ghost ? 0 : 1);
  p.fill(B, body, { gap, w: hw, ang: -.35, vary: .14 });
  p.fill(M(spline([[.05, .06], [.2, .06], [.45, .055], [.7, .035], [.76, .036], [.6, .082], [.42, .128 * fat], [.27, .134 * fat], [.13, .1 * fat]], true, 4)), belly, { gap, w: hw, a: .9, ang: -.35 });
  // patches once the tale is colourful
  if (g > 1.5) {
    const c = ramp([[1.5, '#fff1dc'], [4, '#fff1dc'], [6, '#d2483f'], [9, '#ef7f9f'], [14, '#ffcf8a'], [30, '#ffe9b8']], g), a = smooth(1.5, 2.4, g) * .9;
    p.fill(M(spline([[.24, -.13 * fat], [.36, -.135 * fat], [.38, -.04], [.31, -.01], [.25, -.05]], true, 4)), c, { gap, w: hw, a, ang: .5 });
    p.fill(M(spline([[.52, -.1], [.62, -.08], [.63, -.01], [.56, .015], [.5, -.03]], true, 4)), c, { gap, w: hw, a, ang: .5 });
  }
  // scales
  if (L > 74) {
    const cols = L > 240 ? 9 : L > 130 ? 7 : 5, rows = L > 240 ? 5 : L > 130 ? 4 : 3;
    for (let i = 0; i < cols; i++) for (let k = 0; k < rows; k++) {
      const u = .27 + (i + (k % 2) * .5) * (.45 / cols), tp = 1 - (u - .27) * 1.35;
      const v = (-.09 + k * (.15 / (rows - 1))) * tp, r = .026 * (9 / cols) * .8;
      p.line(M(arc(u, v, r, r * 1.05, -1.25, 1.25, 5)), mix(line, body, .35), lw * .62, { a: .72, j: lw * .25 });
    }
  }
  if (g > 14) {
    const a = smooth(14, 26, g);
    for (let i = 0; i < 26; i++) {
      const u = .12 + (i * .618 % 1) * .62, v = ((i * .377 % 1) - .5) * .2 * (1 - u * .7), k = .6 + .4 * Math.sin(t * 3 + i * 2.4), q = P(u, v);
      p.dot(q[0], q[1], lw * (.5 + (i % 4) * .28) * k, '#fffbe6', a * k);
    }
  }
  p.line(B, line, lw, { closed: true, j: lw * .5 });
  // gill, pectoral fin
  p.line(M(spline([[.175, -.085], [.205, -.01], [.18, .075]], false, 5)), line, lw * .9, { j: lw * .3 });
  finShape([[.23, .035], [.3, .045], [.35 + .09 * fl, .09 + .1 * fl + wv(8, 2)], [.29 + .04 * fl, .115 + .1 * fl + wv(9, 2)], [.235, .07]], [[[.25, .055], [.32 + .06 * fl, .09 + .08 * fl]]]);
  // face
  p.line(M(spline([[.004, .022], [.045, .034], [.085, .026]], false, 4)), line, lw * .95, { j: lw * .25 });
  const er = clamp(L * .024, 1.9, 40), [ex, ey] = P(.105, -.032);
  p.dot(ex, ey, er * 1.18, '#fffdf2');
  p.line(arc(ex, ey, er * 1.2, er * 1.2, 0, TAU, 14), line, lw * .6, { j: lw * .2 });
  const pup = o.cry ? .5 : .66;
  p.dot(ex + er * .12 * dir * -1 - er * .2 * -dir, ey + er * .08, er * pup, '#1b1420'); p.dot(ex - er * .25, ey - er * .3, er * .24, '#fff');
  if (g > 2.6) p.line(M([[.055, -.078], [.14, -.088]]), line, lw * 1.7, { a: smooth(2.6, 3.4, g), j: lw * .3 });
  // whiskers
  if (g > 1.7) {
    const k = smooth(1.7, 7, g), ln = .16 + .5 * k;
    for (const v of [0, 1]) {
      const pts = [];
      for (let i = 0; i <= 7; i++) {
        const q = i / 7;
        pts.push([.035 - Math.sin(q * 3.1) * .055 * (1 + k) + ln * q ** 1.7, .035 + v * .02 + Math.sin(q * 2.2) * (.1 + .1 * k + v * .05) + Math.sin(q * 6 - t * 2.6 + v) * .022 * q * (1 + k)]);
      }
      p.line(M(spline(pts, false, 3)), mix(fin, WHITE, .35), lw * 1.15, { a: smooth(1.7, 2.3, g), j: lw * .2 });
    }
  }
  // a scar from an earlier fight
  if (g > 3.1 && L > 110) {
    const a = smooth(3.1, 3.7, g);
    const c = mix('#7c2f33', '#dfe6ff', smooth(9, 14, g));
    p.line(M([[.42, -.09], [.5, -.03]]), c, lw * 1.1, { a }); p.line(M([[.49, -.095], [.44, -.02]]), c, lw * 1.1, { a });
  }
  // big enough to be somebody's island
  if (g > 4.3 && g < 7.4 && L > 150) {
    const a = smooth(4.3, 4.9, g) * (1 - smooth(6.9, 7.4, g)), old = p.alpha;
    p.alpha = old * a;
    const top = u => P(u, -.142 * fat + (u - .3) * .06);
    const [tx, ty] = top(.2), k = L * .001;
    p.line([[tx, ty], [tx + 6 * k, ty - 60 * k]], '#7a4c30', 7 * k + 1);
    for (const [ax, ay, r] of [[-14, -58, 24], [18, -72, 28], [0, -92, 24]]) p.fill(arc(tx + ax * k, ty + ay * k, r * k * 1.3, r * k * .8, 0, TAU, 12), '#4d9b63', { under: '#255239', gap: 2.6, w: 2.8 });
    p.alpha = old;
  }
  // horns and a mane: by now nobody would call it a fish
  if (g > 6.1) {
    const a = smooth(6.1, 6.9, g), gold = '#ffe6a0';
    for (let i = 0; i < 6; i++) {
      const u = .2 + i * .024;
      p.line(M(spline([[u, -.12 - i * .003], [u + .05, -.16 - i * .006 + wv(i)], [u + .12 + .04 * k01(g), -.15 - i * .012 + wv(i + 1, 3)]], false, 5)), mix(fin, WHITE, .3), lw * 1.5, { a: a * .9, j: lw * .3 });
    }
    for (const s2 of [0, 1]) {
      const o = s2 * .05;
      p.line(M(spline([[.12 + o, -.095], [.15 + o, -.17], [.22 + o, -.235]], false, 5)), mix(gold, INK, .45), lw * 2.7, { a, j: lw * .2 });
      p.line(M(spline([[.12 + o, -.095], [.15 + o, -.17], [.22 + o, -.235]], false, 5)), gold, lw * 1.6, { a, j: lw * .2 });
      p.line(M([[.157 + o, -.18], [.15 + o, -.225]]), gold, lw * 1.4, { a, j: lw * .2 });
    }
  }
  ctx.restore();
}
