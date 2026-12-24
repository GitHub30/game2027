// A tiny crayon. It draws "pressure" (alpha) into a normal 2D canvas; paper.js then
// lets the paper grain eat the light parts away, which is what makes it look waxy.

import { TAU, rng, hash, mix } from './util.js';

/** Points along an ellipse arc. */
export function arc(cx, cy, rx, ry = rx, a0 = 0, a1 = TAU, n = 24) {
  const o = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n;
    o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return o;
}

/** Catmull-Rom spline through the given points, returned as a polyline. */
export function spline(p, closed = false, seg = 6) {
  const n = p.length, o = [];
  if (n < 3) return p.slice();
  const at = i => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let k = 0; k < seg; k++) {
      const t = k / seg, t2 = t * t, t3 = t2 * t;
      o.push([0, 1].map(m => .5 * (2 * b[m] + (c[m] - a[m]) * t
        + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t2
        + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t3)));
    }
  }
  o.push(closed ? o[0].slice() : p[n - 1].slice());
  return o;
}

export const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

export class Pen {
  constructor(ctx) {
    this.ctx = ctx;
    this.boil = 0;      // which "frame" of the hand-drawn wobble we are on
    this.r = rng(1);
    this.alpha = 1;     // global pressure multiplier
    this.wob = 1;       // how unsteady the hand is
  }

  /** Reseed so a shape wobbles the same way for a whole boil frame. */
  id(name) {
    this.r = rng(hash(name) + this.boil * 977);
    return this;
  }

  _path(pts, j, closed) {
    const { r } = this, path = new Path2D();
    j *= this.wob;
    let ox = 0, oy = 0;
    for (let i = 0; i < pts.length; i++) {
      ox = ox * .6 + (r() - .5) * j;
      oy = oy * .6 + (r() - .5) * j;
      const x = pts[i][0] + ox, y = pts[i][1] + oy;
      if (i) path.lineTo(x, y); else path.moveTo(x, y);
    }
    if (closed) path.closePath();
    return path;
  }

  _stroke(path, c, w, a) {
    const { ctx } = this;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = c;
    ctx.globalAlpha = a * .36 * this.alpha;
    ctx.lineWidth = w * 1.5;
    ctx.stroke(path);
    ctx.globalAlpha = a * .92 * this.alpha;
    ctx.lineWidth = w * .82;
    ctx.stroke(path);
    ctx.globalAlpha = 1;
  }

  /** One crayon stroke along a polyline. */
  line(pts, c, w = 2.4, { a = 1, j = .7, closed = false } = {}) {
    this._stroke(this._path(pts, j, closed), c, w, a);
    return this;
  }

  dot(x, y, r, c, a = 1) {
    const { ctx } = this;
    ctx.fillStyle = c;
    ctx.globalAlpha = a * .4 * this.alpha;
    ctx.beginPath(); ctx.arc(x, y, r * 1.25, 0, TAU); ctx.fill();
    ctx.globalAlpha = a * this.alpha;
    ctx.beginPath(); ctx.arc(x, y, r * .9, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    return this;
  }

  /** Flat, fully opaque shape: used to hide whatever is behind a figure. */
  solid(poly, c, a = 1) {
    const { ctx } = this;
    ctx.beginPath();
    poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = c;
    ctx.globalAlpha = a * this.alpha;
    ctx.fill();
    ctx.globalAlpha = 1;
    return this;
  }

  /** Scribble a polygon full with parallel strokes. `under` paints a solid base first. */
  fill(poly, c, { gap = 3, w = 3.2, ang = -.65, a = .88, j = 1, under = null, vary = .1, edge = 0 } = {}) {
    if (under) this.solid(poly, under);
    j *= this.wob;
    const { r } = this, cs = Math.cos(ang), sn = Math.sin(ang);
    // Rotate so that strokes run along x, then scan.
    const q = poly.map(([x, y]) => [x * cs + y * sn, -x * sn + y * cs]);
    let y0 = Infinity, y1 = -Infinity;
    for (const [, y] of q) { if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const paths = [new Path2D(), new Path2D(), new Path2D()];
    const n = q.length;
    for (let y = y0 + gap * (.2 + r() * .5); y < y1; y += gap * (.75 + r() * .5)) {
      const xs = [];
      for (let i = 0, k = n - 1; i < n; k = i++) {
        const [ax, ay] = q[k], [bx, by] = q[i];
        if ((ay > y) !== (by > y)) xs.push(ax + (y - ay) / (by - ay) * (bx - ax));
      }
      xs.sort((m, o) => m - o);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const pad = w * .35;
        let u = xs[i] + pad + (r() - .5) * j * 2, v = xs[i + 1] - pad + (r() - .5) * j * 2;
        if (v < u) { const m = (u + v) / 2; u = m - .1; v = m + .1; }
        const p = paths[(r() * 3) | 0], yy = y + (r() - .5) * j, y2 = y + (r() - .5) * j;
        p.moveTo(u * cs - yy * sn, u * sn + yy * cs);
        p.lineTo(v * cs - y2 * sn, v * sn + y2 * cs);
      }
    }
    this._stroke(paths[0], c, w, a);
    this._stroke(paths[1], mix(c, '#ffffff', vary), w, a);
    this._stroke(paths[2], mix(c, '#1a1030', vary), w, a * .9);
    if (edge) this.line(poly, mix(c, '#2a1a20', .35), edge, { closed: true, j: .5 });
    return this;
  }

  /** Text in crayon. */
  text(str, x, y, size, c, { font = 'Yusei', align = 'center', a = 1, rot = 0, halo = null } = {}) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.font = `${size}px ${font}, "Hiragino Maru Gothic ProN", sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    if (halo) {
      ctx.globalAlpha = this.alpha * a;
      ctx.lineJoin = 'round';
      ctx.lineWidth = size * .28;
      ctx.strokeStyle = halo;
      ctx.strokeText(str, 0, 0);
    }
    ctx.globalAlpha = this.alpha * a;
    ctx.fillStyle = c;
    ctx.fillText(str, 0, 0);
    ctx.restore();
    ctx.globalAlpha = 1;
    return this;
  }
}
