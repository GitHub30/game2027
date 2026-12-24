// Grandpa's hands are your hands. Pointer and keyboard input for the four questions.

import { clamp } from './util.js';
import { middle, unitOf } from './scenes.js';

const TAP_MS = 170, TAP_PX = 9, SETTLE_MS = 45, EAGER_MS = 220, EAGER_PX = 14, PAIR_MS = 260;

const KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', 'Space'];

export class Hands {
  constructor(el, stage) {
    this.el = el;
    this.stage = stage;
    this.pts = new Map();
    this.early = new Map();     // fingers that came down before it was their turn
    this.keys = new Set();
    this.byKey = false;         // which kind of instructions to show
    this.deaf = 0;
    this.game = null;           // the gesture being listened to
    const on = (t, f, o) => el.addEventListener(t, f, o);
    on('pointerdown', e => {
      if (e.target.closest('button, a, dialog, .scroll')) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      this.byKey = false;
      const p = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, at: performance.now(), far: 0 };
      if (this.game && performance.now() >= this.deaf) { this._press(p); return; }
      this.early.set(p.id, p);
      if (!this.game) this.onidle?.();
    });
    on('pointermove', e => {
      const q = this.early.get(e.pointerId);
      if (q) {
        q.x = e.clientX; q.y = e.clientY;
        // someone who could not wait and is already stretching
        if (this.game?.eager && performance.now() - q.at > EAGER_MS && Math.hypot(q.x - q.x0, q.y - q.y0) > EAGER_PX) this._press(q);
        return;
      }
      const p = this.pts.get(e.pointerId);
      if (!p) return;
      p.x = e.clientX; p.y = e.clientY;
      p.far = Math.max(p.far, Math.hypot(p.x - p.x0, p.y - p.y0));
      this.game?.move?.();
    });
    const up = e => {
      this.early.delete(e.pointerId);
      const p = this.pts.get(e.pointerId);
      if (!p) return;
      this.pts.delete(e.pointerId);
      p.held = performance.now() - p.at;
      this.game?.up?.(p, e.type === 'pointercancel');
    };
    on('pointerup', up);
    on('pointercancel', up);
    on('contextmenu', e => { if (this.game) e.preventDefault(); });
    addEventListener('keydown', e => {
      const k = e.key === ' ' ? 'Space' : e.key;
      if (!KEYS.includes(k) || e.metaKey || e.ctrlKey || e.altKey) return;
      const b = e.target.closest?.('button, a, dialog');
      if (b) { if (!this.game || !k.startsWith('Arrow') || b.closest('dialog')) return; b.blur(); }   // arrows always reach the hands
      e.preventDefault();
      this.byKey = true;
      if (!this.game) { if (!e.repeat && (k === 'Enter' || k === 'Space')) this.onidle?.(); return; }
      if (e.repeat && !k.startsWith('Arrow')) return;
      this.keys.add(k);
      this.game.key?.(k, e.repeat);
    });
    addEventListener('keyup', e => { const k = e.key === ' ' ? 'Space' : e.key; if (this.keys.delete(k)) this.game?.keyup?.(k); });
    addEventListener('blur', () => { this.keys.clear(); this.game?.lost?.(); });
  }

  _press(p) {
    this.early.delete(p.id);
    try { this.el.setPointerCapture(p.id); } catch { /* the pointer is already gone */ }
    this.pts.set(p.id, p);
    this.game.down?.();
  }

  /** Listen for one telling. Resolves with the value that was told. */
  tell(tale, { begin, change, end } = {}) {
    this.deaf = performance.now() + 260;   // the tap that skipped a line is not an answer
    return new Promise(done => {
      const { stage } = this, L = () => stage.L;
      let started = false;
      const start = () => { if (!started) { started = true; stage.live = true; begin?.(); } };
      const finish = v => { this.game = null; this.pts.clear(); stage.live = false; stop?.(); end?.(); done(v); };
      const cancel = () => { started = false; stage.live = false; tale.value = 0; tale.effort = 0; end?.(true); };
      let stop = null;

      if (tale.kind === 'L' || tale.kind === 'H') {
        const trail = [];
        const area = () => (tale.kind === 'L' ? L().tw : L().th);
        const put = px => {
          tale.value = clamp(px, 7, area() * 1.04) / unitOf(L(), tale);
          trail.push([performance.now(), tale.value]);
          while (trail.length > 40) trail.shift();
          change?.(clamp(px / area()));
        };
        const read = () => {
          const p = [...this.pts.values()];
          if (tale.kind === 'H') return L().floor - Math.min(...p.map(q => q.y));
          return p.length > 1 ? Math.abs(p[0].x - p[1].x) : 2 * Math.abs(p[0].x - middle(L(), tale));
        };
        // A finger always slips a little as it lifts: use what it said just before.
        const settled = () => { const t = performance.now() - SETTLE_MS; let v = tale.value; for (const [at, x] of trail) { if (at > t) break; v = x; } return v; };
        // Two fingers never leave together: after the first one the answer is held for a moment.
        let pair = null;
        const paired = () => pair && performance.now() < pair.till;
        this.game = {
          eager: true,
          down: () => { pair = null; start(); put(read()); },
          move: () => { if (!paired()) { pair = null; put(read()); } },
          up: (p, gone) => {
            if (this.pts.size) { pair = { v: settled(), till: performance.now() + PAIR_MS }; return; }
            if (gone || (p.held < TAP_MS && p.far < TAP_PX && !pair)) return cancel();
            tale.value = paired() ? pair.v : settled();
            finish(tale.value);
          },
          key: k => {
            if (k === 'Enter' || k === 'Space') { if (started) finish(tale.value); return; }
            const up = k === 'ArrowRight' || k === 'ArrowUp', px = tale.value * unitOf(L(), tale);
            start();
            put((px || area() * .08) + (up ? 1 : -1) * area() * .016);
          },
        };
      } else if (tale.kind === 'T') {
        let on = false;
        const press = () => { if (on) return; on = true; tale.value = 0; start(); };
        const release = () => { if (!on) return; on = false; if (tale.value < .35) cancel(); else finish(tale.value); };
        stop = stage.every(dt => {
          if (!on) for (const p of this.early.values()) if (performance.now() - Math.max(p.at, this.deaf) > EAGER_MS) this._press(p);
          tale.effort += ((on ? 1 : 0) - tale.effort) * Math.min(1, dt * 9);
          if (on) { tale.value += dt; change?.(clamp(tale.value / 10)); if (tale.value > 48) release(); }
        });
        this.game = { down: press, up: () => { if (!this.pts.size) release(); }, key: k => { if (k === 'Enter' || k === 'Space') press(); }, keyup: k => { if (k === 'Enter' || k === 'Space') release(); }, lost: () => { if (on) { on = false; cancel(); } } };
      } else {
        let idle = 0;
        const most = Math.max(12, Math.floor(tale.hi * 1.6) + 4);
        const add = () => {
          start(); idle = 0;
          if (tale.value >= most) return;
          tale.born[tale.value] = stage.t; tale.value++; tale.effort = 1;
          change?.(tale.value);
        };
        stop = stage.every(dt => {
          tale.effort = Math.max(0, tale.effort - dt * 1.4);
          if (!tale.value) return;
          idle += dt; tale.idle = clamp((idle - .3) / 1.1);
          if (idle < 1.4) return;
          idle = tale.idle = 0;
          if (tale.value < 2) cancel(); else finish(tale.value);
        });
        this.game = { down: add, key: (k, rep) => { if (!rep && (k === 'Enter' || k === 'Space')) add(); } };
      }
    });
  }

  /** The last telling: no limit, no judge. Returns a live view of the arms. */
  free() {
    const view = { down: false, reach: 0, lifted: 0, end: () => { this.game = null; this.pts.clear(); this.stage.live = false; } };
    const { stage } = this;
    const read = () => { const p = [...this.pts.values()]; if (!p.length) return; view.reach = (p.length > 1 ? Math.abs(p[0].x - p[1].x) : 2 * Math.abs(p[0].x - stage.L.cx)) / stage.L.tw; };
    const press = () => { view.down = true; stage.live = true; }, lift = () => { if (view.down) { view.down = false; view.lifted++; } };
    this.game = {
      eager: true, down: () => { press(); read(); }, move: read, up: () => { if (!this.pts.size) lift(); },
      key: () => { press(); view.reach = Math.max(view.reach, 1.1); }, keyup: () => { if (!this.keys.size) lift(); }, lost: lift,
    };
    return view;
  }
}
