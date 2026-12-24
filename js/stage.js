// One clock, one sheet of paper, and whatever is drawn on it right now.
// Scenes are plain functions of `stage.s`; the story (main.js) only changes that state.

import { Paper } from './paper.js';
import { Pen } from './crayon.js';
import { ease, lerp, mix } from './util.js';
import { layout } from './night.js';
import { SCENES } from './scenes.js';

export class Stage {
  constructor(canvas) {
    this.paper = new Paper(canvas);
    this.bg = new Pen(null);
    this.fg = new Pen(null);
    this.t = 0;
    this.rate = 1;            // the test bot turns this up
    this.live = false;        // true while a hand is on the screen
    this.jobs = new Set();
    this.moving = 0;
    this.scene = 'blank';
    this.s = {};
    this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.slow = 0;
    this.drawn = -1;
    this.last = performance.now();
    addEventListener('resize', () => { this.resize(); this.draw(); });
    this.resize();
    const loop = now => { requestAnimationFrame(loop); this._frame(now); };
    requestAnimationFrame(loop);
  }

  resize() {
    this.W = Math.max(280, innerWidth);
    this.H = Math.max(300, innerHeight);
    this.L = layout(this.W, this.H);
    this.paper.resize(this.W, this.H);
    this.key = null;
    this.drawn = -1;
    this.onresize?.();
  }

  _frame(now) {
    const gap = now - this.last;
    this.last = now;
    if (document.hidden) return;
    this.t += Math.min(.1, gap / 1000) * this.rate;
    const dt = Math.min(.1, gap / 1000) * this.rate;
    for (const j of [...this.jobs]) j(dt);
    const busy = this.live || this.moving > 0;
    // At rest the drawing moves on threes, like something flipped by hand.
    if (!busy && this.t - this.drawn < .05 * this.rate) return;
    this.draw();
    if (busy) this._pace(gap);
  }

  /** If the device cannot keep up, draw on a slightly smaller sheet. */
  _pace(gap) {
    this.slow = gap > 34 && gap < 400 ? this.slow + 1 : Math.max(0, this.slow - 2);
    if (this.slow < 45 || this.paper.quality < .55) return;
    this.slow = 0;
    this.paper.quality *= .8;
    this.resize();
    this.draw();          // resizing wipes the canvas; never show that
  }

  draw() {
    const S = SCENES[this.scene], { paper, L, s, t } = this;
    this.drawn = t;
    const boil = this.still ? 0 : Math.floor(t * 6.5) % 4, slow = this.still ? 0 : Math.floor(t * 2.2) % 3;
    const key = this.scene + (S.key ? S.key(s) : '');
    if (key !== this.key) {
      this.key = key;
      this.bg.ctx = paper.layer('bg');
      this.bg.alpha = this.bg.wob = 1;
      S.bg?.(this.bg, L, s);
    }
    this.fg.ctx = paper.layer('fg');
    this.fg.boil = boil;
    this.fg.alpha = this.fg.wob = 1;
    S.fg?.(this.fg, L, s, t, paper.look);
    paper.present(slow, boil);
  }

  // ── time

  /** Run fn(0..1) over `sec` seconds of stage time. */
  tween(sec, fn, e = ease.inOut) {
    return new Promise(done => {
      let x = 0;
      this.moving++;
      const job = dt => {
        x = sec > 0 ? Math.min(1, x + dt / sec) : 1;
        fn(e(x));
        if (x >= 1) { this.jobs.delete(job); this.moving--; done(); }
      };
      this.jobs.add(job);
    });
  }

  /** Move numeric properties of an object. */
  to(o, vals, sec, e) {
    const from = {};
    for (const k in vals) from[k] = o[k] ?? 0;
    return this.tween(sec, q => { for (const k in vals) o[k] = lerp(from[k], vals[k], q); }, e);
  }

  /** Wait; a tap cuts it short unless `firm`. Resolves to true if it was cut. */
  wait(sec, firm = false) {
    return new Promise(done => {
      let left = sec;
      const job = dt => {
        left -= dt;
        if (left <= 0 || (job.cut && !firm)) { this.jobs.delete(job); done(!!job.cut); }
      };
      job.skippable = !firm;
      this.jobs.add(job);
    });
  }

  /** Call back every frame until told to stop. */
  every(fn) {
    const job = dt => fn(dt);
    this.jobs.add(job);
    return () => this.jobs.delete(job);
  }

  skip() {
    let any = false;
    for (const j of this.jobs) if (j.skippable) { j.cut = true; any = true; }
    return any;
  }

  // ── changing pictures

  /** The drawing wears off the paper, the paper changes colour, the next drawing comes up. */
  async go(name, s = {}, { out = .7, turn = .4, come = .9 } = {}) {
    const { look } = this.paper, from = { ...look }, S = SCENES[name], vig = S.vig ?? .45;
    if (this.scene !== 'blank') await this.tween(out, q => { look.fg = 1 - q; look.bg = Math.min(from.bg, 1 - q); }, ease.sine);
    look.fg = look.bg = 0;
    this.scene = name;
    this.s = s;
    this.key = null;
    await this.tween(from.paper === S.paper ? .05 : turn, q => { look.paper = mix(from.paper, S.paper, q); look.vig = lerp(from.vig, vig, q); }, ease.sine);
    await this.tween(come, q => { look.fg = look.bg = q; }, ease.sine);
  }

  /** Same, but instantly. */
  cut(name, s = {}) {
    const S = SCENES[name], { look } = this.paper;
    this.scene = name; this.s = s; this.key = null;
    Object.assign(look, { paper: S.paper, vig: S.vig ?? .45, fg: 1, bg: 1 });
  }
}
