// All sound is synthesised here. There are no samples.
// Each time a stretch is believed, the next two bars of one tune are played, so the
// melody people hear whole at the end is one they have been putting together themselves.

import { clamp, rng } from './util.js';

const LEVEL = 1.5;
const hz = m => 440 * 2 ** ((m - 69) / 12);

// 16 bars of 3/4. [beat, midi note]
const TUNE = [
  ['C', [0, 55], [1, 60], [2, 62]], ['C', [0, 64], [2, 67]], ['a', [0, 64], [1, 62], [2, 60]], ['G', [0, 62]],
  ['C', [0, 55], [1, 60], [2, 62]], ['C', [0, 64], [2, 67]], ['F', [0, 69], [1, 67], [2, 64]], ['G', [0, 67]],
  ['F', [0, 69], [1, 72], [2, 69]], ['C', [0, 67], [2, 64]], ['d', [0, 62], [1, 64], [2, 67]], ['a', [0, 64]],
  ['a', [0, 57], [1, 60], [2, 62]], ['G', [0, 64], [2, 62]], ['F', [0, 60], [2, 57]], ['C', [0, 60]],
];
const CHORD = { C: [36, 52, 55], a: [33, 52, 57], G: [31, 50, 55], F: [29, 53, 57], d: [38, 53, 57] };

export class Sound {
  constructor(muted) { this.muted = !!muted; this.bar = 0; }

  /** Must be called from a tap or key press. */
  unlock() {
    if (this.c) { if (this.c.state === 'suspended') this.c.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    let c;
    try { c = new AC({ latencyHint: 'interactive' }); } catch { return; }
    this.c = c;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 4; comp.release.value = .25;
    this.out = c.createGain(); this.out.gain.value = this.muted ? 0 : LEVEL;
    this.out.connect(comp).connect(c.destination);
    // a small wooden room
    const len = c.sampleRate * 2.1, ir = c.createBuffer(2, len, c.sampleRate), r = rng(4);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch); let lp = 0;
      for (let i = 0; i < len; i++) { lp += ((r() * 2 - 1) - lp) * .32; d[i] = lp * (1 - i / len) ** 3.4 * (i < 400 ? i / 400 : 1); }
    }
    const conv = c.createConvolver(); conv.buffer = ir;
    this.rev = c.createGain(); this.rev.gain.value = .85; this.rev.connect(conv).connect(this.out);
    this.music = c.createGain(); this.music.gain.value = 1; this.music.connect(this.out);
    this.ambG = c.createGain(); this.ambG.gain.value = 1; this.ambG.connect(this.out);
    const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = r() * 2 - 1;
    this.noiseBuf = nb;
    c.resume?.().catch(() => {});
    if (this.wantAmb) this.amb(this.wantAmb);
  }

  /** Nothing should make noise in a tab nobody is looking at. */
  sleep(on) { if (this.c) (on ? this.c.suspend() : this.c.resume()).catch(() => {}); }

  mute(m) {
    this.muted = m;
    if (this.c) this.out.gain.setTargetAtTime(m ? 0 : LEVEL, this.c.currentTime, .05);
  }
  get t() { return this.c.currentTime; }

  // ── building blocks

  tone(f, { t = 0, d = .3, g = .1, type = 'sine', a = .004, to = 0, pan = 0, rev = .2, out = this.out, lp = 0 } = {}) {
    if (!this.c) return;
    const { c } = this, T = this.t + t, o = c.createOscillator(), v = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, T);
    if (to) o.frequency.exponentialRampToValueAtTime(to, T + d);
    v.gain.setValueAtTime(0, T); v.gain.linearRampToValueAtTime(g, T + a); v.gain.exponentialRampToValueAtTime(g * .001 + 1e-5, T + d);
    let n = o;
    if (lp) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; n.connect(q); n = q; }
    n.connect(v); n = v;
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; n.connect(p); n = p; }
    n.connect(out);
    if (rev) { const s = c.createGain(); s.gain.value = rev; n.connect(s).connect(this.rev); }
    o.start(T); o.stop(T + d + .05);
  }

  noise({ t = 0, d = .2, g = .1, f = 1000, q = 1, to = 0, type = 'bandpass', a = .005, rev = .1, pan = 0 } = {}) {
    if (!this.c) return;
    const { c } = this, T = this.t + t, s = c.createBufferSource(), b = c.createBiquadFilter(), v = c.createGain();
    s.buffer = this.noiseBuf; s.loop = true;
    b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, T);
    if (to) b.frequency.exponentialRampToValueAtTime(to, T + d);
    v.gain.setValueAtTime(0, T); v.gain.linearRampToValueAtTime(g, T + a); v.gain.exponentialRampToValueAtTime(g * .001 + 1e-5, T + d);
    s.connect(b).connect(v);
    let n = v;
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; n.connect(p); n = p; }
    n.connect(this.out);
    if (rev) { const r = c.createGain(); r.gain.value = rev; n.connect(r).connect(this.rev); }
    s.start(T, Math.random()); s.stop(T + d + .05);
  }

  box(m, t = 0, g = .13, out = this.music) { // music box
    const f = hz(m);
    this.tone(f, { t, d: 1.7, g, rev: .5, out });
    this.tone(f * 3.01, { t, d: .5, g: g * .22, rev: .3, out });
    this.tone(f * 5.4, { t, d: .12, g: g * .12, rev: .2, out });
  }
  string(m, t = 0, g = .1, d = .9, out = this.music) { // soft plucked string
    const f = hz(m);
    this.tone(f, { t, d, g, type: 'triangle', rev: .3, out, lp: Math.min(5000, f * 6) });
    this.tone(f * 2, { t, d: d * .5, g: g * .3, rev: .2, out });
  }
  pad(ms, t, d, g = .03) {
    if (!this.c) return;
    const { c } = this, T = this.t + t;
    for (const m of ms) for (const det of [-5, 5]) {
      const o = c.createOscillator(), v = c.createGain(), q = c.createBiquadFilter();
      o.type = 'triangle'; o.frequency.value = hz(m); o.detune.value = det; q.type = 'lowpass'; q.frequency.value = 1100;
      v.gain.setValueAtTime(0, T); v.gain.linearRampToValueAtTime(g, T + d * .35); v.gain.linearRampToValueAtTime(0, T + d * 1.15);
      o.connect(q).connect(v); v.connect(this.music); const s = c.createGain(); s.gain.value = .6; v.connect(s).connect(this.rev);
      o.start(T); o.stop(T + d * 1.2);
    }
  }

  // ── the tune

  /** Play bars [from, from+count) and return how long that takes, in seconds. */
  tune(from, count, { bpm = 126, up = 17, g = .11, style = 'box', t = 0 } = {}) {
    if (!this.c) return count * 3 * 60 / bpm;
    const b = 60 / bpm;
    for (let i = 0; i < count; i++) {
      const [ch, ...notes] = TUNE[(from + i) % 16], T = t + i * 3 * b, [bass, x, y] = CHORD[ch], k = up - 12;
      for (const [beat, m] of notes) {
        const h = Math.random() * .012;
        if (style === 'slow') { this.box(m + up - 12, T + beat * b + h, g * .8); this.string(m + k, T + beat * b + h, g * .55, 2.2); } else this.box(m + up, T + beat * b + h, g);
      }
      this.string(bass + k + 12, T, g * .62, 1.3);
      if (style === 'slow') this.pad([x + k, y + k, bass + k + 24], T, 3 * b, g * .2);
      else { this.string(x + k + 12, T + b, g * .3, .6); this.string(y + k + 12, T + b, g * .3, .6); this.string(x + k + 12, T + 2 * b, g * .26, .6); this.string(y + k + 12, T + 2 * b, g * .26, .6); }
    }
    return count * 3 * b;
  }

  /** The next two bars, as a reward. */
  next(edge) {
    this.tune(this.bar, 2, { g: edge ? .13 : .1 });
    this.bar = (this.bar + 2) % 16;
    if (edge) for (let i = 0; i < 6; i++) this.tone(hz(89 + [0, 4, 7, 12, 16, 19][i]), { t: .05 + i * .055, d: .5, g: .022, rev: .6 });
  }

  quiet(sec = 1.2) { // fade whatever tune is playing, then restore the bus
    if (!this.c) return;
    const g = this.music.gain; g.cancelScheduledValues(this.t); g.setTargetAtTime(0, this.t, sec / 3);
    const old = this.music; this.music = this.c.createGain(); this.music.connect(this.out);
    setTimeout(() => old.disconnect(), sec * 2500);
  }

  // ── gestures

  /** A slide whistle that follows the hands. x: 0..1 */
  stretch(x) {
    if (!this.c) return;
    const f = 260 * 2 ** (clamp(x) * 2.1);
    if (!this.wh) {
      const { c } = this, o = c.createOscillator(), v = c.createGain(), l = c.createOscillator(), lg = c.createGain();
      o.type = 'sine'; o.frequency.value = f; l.frequency.value = 6; lg.gain.value = f * .012; l.connect(lg).connect(o.frequency);
      v.gain.value = 0; v.gain.setTargetAtTime(.045, this.t, .03);
      o.connect(v); v.connect(this.out); const s = c.createGain(); s.gain.value = .35; v.connect(s).connect(this.rev);
      o.start(); l.start(); this.wh = { o, v, l };
    }
    this.wh.o.frequency.setTargetAtTime(f, this.t, .025);
  }
  stretchEnd() {
    if (!this.wh) return;
    const { o, v, l } = this.wh; this.wh = null;
    v.gain.cancelScheduledValues(this.t); v.gain.setTargetAtTime(0, this.t, .04); o.stop(this.t + .3); l.stop(this.t + .3);
  }

  fight(on) {
    if (!this.c) return;
    if (on && !this.fi) {
      const { c } = this, o = c.createOscillator(), q = c.createBiquadFilter(), v = c.createGain(), l = c.createOscillator(), lg = c.createGain();
      o.type = 'sawtooth'; o.frequency.value = 62; q.type = 'bandpass'; q.frequency.value = 320; q.Q.value = 5; l.type = 'triangle'; l.frequency.value = 7.3; lg.gain.value = 130;
      l.connect(lg).connect(q.frequency); v.gain.value = 0; v.gain.setTargetAtTime(.12, this.t, .08); o.connect(q).connect(v).connect(this.out); o.start(); l.start();
      const splash = () => { if (!this.fi) return; this.noise({ d: .28, g: .05 + Math.random() * .05, f: 900 + Math.random() * 900, to: 400, q: .7, pan: Math.random() - .5 }); this.fi.h = setTimeout(splash, 170 + Math.random() * 520); };
      this.fi = { o, l, v }; splash();
    } else if (!on && this.fi) {
      const { o, l, v, h } = this.fi; clearTimeout(h); this.fi = null; v.gain.cancelScheduledValues(this.t); v.gain.setTargetAtTime(0, this.t, .02); o.stop(this.t + .2); l.stop(this.t + .2);
      this.tone(1500, { d: .12, g: .06, to: 300, type: 'triangle' }); this.noise({ d: .35, g: .1, f: 1500, to: 300, q: .6 });
    }
  }

  pop(n = 0) { const f = hz(60 + [0, 2, 4, 7, 9][n % 5] + 12 * Math.min(2, (n / 5) | 0)); this.tone(f, { d: .16, g: .12, type: 'triangle', to: f * 1.25 }); this.noise({ d: .05, g: .04, f: 1800 }); }
  click() { this.tone(660, { d: .09, g: .05, type: 'triangle' }); }

  /** Suspense while the child thinks. */
  think(sec) {
    const n = Math.max(2, Math.round(sec * 3.2));
    for (let i = 0; i < n; i++) { const q = i / n, t = sec * (1 - (1 - q) ** 1.5) * .96; this.tone(118 - q * 14, { t, d: .17, g: .1 + q * .1, to: 62, rev: .1 }); this.noise({ t, d: .05, g: .02 + q * .03, f: 260, q: .6 }); }
  }
  same() { this.tone(392, { d: .16, g: .1, type: 'triangle' }); this.tone(330, { t: .13, d: .22, g: .1, type: 'triangle' }); }
  caught() {
    this.tone(720, { d: .55, g: .1, to: 170, rev: .3 });
    for (const [t, m] of [[.5, 45], [.64, 43]]) { this.tone(hz(m), { t, d: .5, g: .17, type: 'sawtooth', lp: 1300, rev: .3 }); this.noise({ t, d: .05, g: .1, f: 1400, q: 1.5 }); }
  }
  firefly() { [88, 83, 79, 76].forEach((m, i) => this.tone(hz(m), { t: i * .11, d: .6, g: .03, rev: .8 })); }
  page(g = .13) { g *= 1.4; this.noise({ d: .16, g, f: 1300, to: 4200, q: .7, a: .02 }); this.noise({ t: .1, d: .1, g: g * .6, f: 2600, q: .6 }); }
  peel() { for (let i = 0; i < 9; i++) this.noise({ t: i * .035 + Math.random() * .015, d: .05, g: .05 + i * .012, f: 1500 + i * 420, q: 1.2, a: .004 }); this.noise({ t: .3, d: .22, g: .12, f: 1600, to: 4800, q: .7, a: .02 }); }
  splash() { this.noise({ d: .5, g: .16, f: 700, to: 2400, q: .5, a: .01, rev: .3 }); for (let i = 0; i < 6; i++) this.tone(500 + Math.random() * 900, { t: .12 + i * .06, d: .09, g: .035, to: 1400 + Math.random() * 700, rev: .3 }); }
  scribble(sec = .8) { for (let t = 0; t < sec; t += .085 + Math.random() * .05) this.noise({ t, d: .075, g: .06, f: 2600 + Math.random() * 1600, q: 1.6, a: .02, rev: 0 }); }
  chime() { [[2093, 0], [3140, .02], [5230, .01]].forEach(([f, t], i) => this.tone(f * (1 + (Math.random() - .5) * .004), { t, d: 2.6 - i * .6, g: .02 / (i + 1), rev: .7, pan: .4 })); }

  /** Talking noises. who: 'gp' or an age. */
  voice(who) {
    if (!this.c) return;
    const now = this.t; if (this.lastV && now - this.lastV < .052) return; this.lastV = now;
    const base = who === 'gp' ? 138 : { 5: 430, 7: 405, 9: 380, 12: 330, 15: 262, 28: 236 }[who] || 300;
    const { c } = this, f = base * (.92 + Math.random() * .22), o = c.createOscillator(), v = c.createGain(), a = c.createBiquadFilter();
    o.type = who === 'gp' ? 'sawtooth' : 'triangle'; o.frequency.setValueAtTime(f, now); o.frequency.linearRampToValueAtTime(f * (.94 + Math.random() * .1), now + .06);
    a.type = 'bandpass'; a.Q.value = 1.6; a.frequency.value = [760, 480, 620, 1050, 900][(Math.random() * 5) | 0] * (who === 'gp' ? .85 : 1.35);
    v.gain.setValueAtTime(0, now); v.gain.linearRampToValueAtTime(who === 'gp' ? .12 : .27, now + .008); v.gain.exponentialRampToValueAtTime(.0006, now + .075);
    o.connect(a).connect(v).connect(this.out); o.start(now); o.stop(now + .09);
  }

  // ── places

  amb(name) {
    this.wantAmb = name;
    if (!this.c) return;
    if (this.ambOff) { this.ambOff(); this.ambOff = null; }
    if (!name) return;
    const { c } = this, bus = c.createGain(), stop = []; bus.gain.value = 0; bus.gain.setTargetAtTime(1, this.t, .9); bus.connect(this.ambG);
    const send = c.createGain(); send.gain.value = .25; bus.connect(send).connect(this.rev);
    let alive = true;
    const air = (f, g) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), v = c.createGain(); s.buffer = this.noiseBuf; s.loop = true; b.type = 'lowpass'; b.frequency.value = f; v.gain.value = g; s.connect(b).connect(v).connect(bus); s.start(); stop.push(s); };
    const chirp = (f, rate, g, on, gap, pan) => { // an insect: a carrier, a fast tremolo, and phrases
      const o = c.createOscillator(), am = c.createOscillator(), ag = c.createGain(), v = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
      o.frequency.value = f; am.frequency.value = rate; ag.gain.value = .5; const m = c.createGain(); m.gain.value = .5; am.connect(ag).connect(m.gain); v.gain.value = 0; if (p.pan) p.pan.value = pan;
      o.connect(m).connect(v).connect(p).connect(bus); o.start(); am.start(); stop.push(o, am);
      const phrase = () => { if (!alive) return; const T = this.t + .02; v.gain.setTargetAtTime(g, T, on * .22); v.gain.setTargetAtTime(0, T + on * .62, on * .2); setTimeout(phrase, (on + gap * (.7 + Math.random() * .6)) * 1000); };
      setTimeout(phrase, Math.random() * 1400);
    };
    if (name === 'night') {
      air(420, .022); chirp(4150, 27, .011, 1.15, 1.5, -.5); chirp(4420, 31, .008, 1, 2.2, .55); chirp(3350, 14, .006, 2.4, 3.4, .1);
      const furin = () => { if (!alive) return; this.chime(); if (Math.random() > .5) setTimeout(() => alive && this.chime(), 420); setTimeout(furin, 7000 + Math.random() * 9000); };
      setTimeout(furin, 2600);
    } else if (name === 'day') { air(900, .02); chirp(4700, 62, .013, 3.2, 1.1, -.4); chirp(5150, 71, .009, 2.6, 1.8, .5); } else if (name === 'river') { air(1500, .03); chirp(4700, 62, .008, 3.2, 1.6, .4); } else if (name === 'room') air(300, .012);
    this.ambOff = () => { alive = false; bus.gain.cancelScheduledValues(this.t); bus.gain.setTargetAtTime(0, this.t, .4); setTimeout(() => { stop.forEach(n => { try { n.stop(); } catch { /* already stopped */ } }); bus.disconnect(); send.disconnect(); }, 2200); };
  }

  /** An endlessly rising tone for an endlessly growing fish. */
  rise(z, vol = 1) {
    if (!this.c) return;
    if (!this.sh) this.sh = Array.from({ length: 7 }, () => { const o = this.c.createOscillator(), v = this.c.createGain(); v.gain.value = 0; o.connect(v); v.connect(this.out); const s = this.c.createGain(); s.gain.value = .5; v.connect(s).connect(this.rev); o.start(); return { o, v }; });
    this.sh.forEach(({ o, v }, i) => {
      const p = (((i + z) % 7) + 7) % 7, w = Math.sin(p / 7 * Math.PI) ** 2;
      const f = 55 * 2 ** p;
      if (Math.abs(f / o.frequency.value - 1) > .4) { v.gain.setValueAtTime(0, this.t); o.frequency.setValueAtTime(f, this.t); } else o.frequency.setTargetAtTime(f, this.t, .05);
      v.gain.setTargetAtTime(w * .028 * vol, this.t, .08);
    });
  }
  riseEnd() { if (!this.sh) return; this.sh.forEach(({ o, v }) => { v.gain.cancelScheduledValues(this.t); v.gain.setTargetAtTime(0, this.t, .7); o.stop(this.t + 4); }); this.sh = null; }
}
