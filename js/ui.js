// Everything made of real text: speech, narration, menus, the written half of the diary.

import * as Q from './pictures.js';
import { drift } from './cosmos.js';
import { clamp } from './util.js';

const $ = s => document.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

/** In vertical writing a number stands upright, squeezed into one square. */
const upright = str => str.split(/(\d[\d.]*)/).filter(Boolean).map(s => (/^\d/.test(s) && s.length < 5 ? el('span', 'tcy', s) : s));

/** Seconds a person needs to read something. */
export const reading = (str, lang) => (lang === 'ja' ? .85 + str.length * .092 : .95 + str.length * .047);

export class UI {
  constructor(stage, sound, T) {
    Object.assign(this, { stage, sound, T });
    this.bubble = $('#bubble'); this.narrEl = $('#narr'); this.hintEl = $('#hint'); this.whenEl = $('#when');
    this.pageEl = $('#page'); this.noteEl = $('#note'); this.titleEl = $('#title'); this.endEl = $('#end'); this.calls = $('#calls'); this.live = $('#live');
    $('#logo').textContent = T.title;
    $('#b-sound').addEventListener('click', e => { this.onmute?.(); if (e.detail) e.currentTarget.blur(); });
    $('#b-menu').addEventListener('click', () => this.openMenu());
    $('#menu').addEventListener('close', () => document.activeElement?.blur?.());
    stage.onresize = () => this.place();
    this.place();
  }

  /** Tell the stylesheet where things are. */
  place() {
    const { L, W, H } = this.stage, st = document.documentElement.style, px = (k, v) => st.setProperty(k, `${Math.round(v)}px`);
    px('--ground', L.ground); px('--foot', H - L.ground); px('--gx', L.gx); px('--kx', L.kx); px('--head', L.headTop); px('--top', L.top); px('--side', L.cx - L.tw * .475 - 14);
    const S = Q.storyFrame(W, H), F = Q.pageFrame(W, H), E = Q.endFrame(W, H);
    const C = Q.coverFrame(W, H);
    px('--story', S.y + S.h); px('--cover', C.y + C.h);
    if (F.tall) { px('--px', F.x); px('--py', F.y + F.h + 20); px('--pw', F.w); px('--ph', H - F.y - F.h - 74); } else { px('--px', F.x + F.w + 36); px('--py', F.y); px('--pw', F.tw); px('--ph', F.h); }
    px('--ax', E.x); px('--ay', E.y); px('--aw', E.w); px('--ah', E.h);
    px('--ey', F.tall ? E.y + E.h + 30 : 0); px('--ex', F.tall ? 0 : E.x + E.w + 26);
    document.documentElement.classList.toggle('tall', F.tall);
  }

  tone(ink) { document.documentElement.classList.toggle('ink', !!ink); }

  when(a, b) {
    this.whenEl.replaceChildren(...(a ? [el('b', '', a), el('span', '', b)] : []));
    this.whenEl.classList.toggle('on', !!a);
  }

  hud(on) { $('#hud').classList.toggle('on', !!on); }

  hint(text) {
    this.hintEl.classList.toggle('on', !!text);
    if (text) this.hintEl.textContent = text;
  }

  // ── speech

  /** Put words in somebody's mouth. With `hold` the bubble stays until hush(). */
  async say(who, text, { hold = false, voice = who, extra = 0 } = {}) {
    const { stage, sound, bubble } = this, id = this.sid = (this.sid || 0) + 1, chars = [...text];
    const shown = el('span'), ghost = el('span', 'ghost', text);
    bubble.firstElementChild.replaceChildren(shown, ghost);
    bubble.className = `on ${who === 'gp' ? 'gp' : 'kid'}`;
    // sit under whoever is talking, with the tail pointing at them
    const l = stage.scene === 'cosmos' ? drift(stage.L, stage.s.z) : stage.L, x = who === 'gp' ? l.gx : l.kx, w = bubble.offsetWidth, h = bubble.offsetHeight;
    const left = clamp(x - w / 2, 10, Math.max(10, stage.W - w - 10));
    bubble.style.left = `${left}px`;
    bubble.style.top = `${stage.L.ground + clamp((stage.H - stage.L.ground - h) / 2 + 5, 13, 60)}px`;
    bubble.style.setProperty('--tail', `${clamp(x - left, 26, w - 26)}px`);
    this.live.textContent = text;
    const pace = who === 'gp' ? .052 : .042;
    for (let i = 1; i <= chars.length; i++) {
      shown.textContent = chars.slice(0, i).join(''); ghost.textContent = chars.slice(i).join('');
      if (i % 2 && !/[\s、。…！？,.!?“”]/.test(chars[i - 1])) sound.voice(voice);
      const stop = /[、。！？,.!?]/.test(chars[i - 1]) ? 3 : chars[i - 1] === '…' ? 4 : 1;
      if (await stage.wait(pace * stop)) { shown.textContent = text; ghost.textContent = ''; break; }
      if (this.sid !== id) return;
    }
    if (hold) return;
    await stage.wait(reading(text, this.T.lang) * .8 + extra);
    if (this.sid === id) this.hush();
  }

  hush() { this.sid = (this.sid || 0) + 1; this.bubble.classList.remove('on'); }

  // ── narration

  /** where: low (under a picture) | under (the notebook) | floor (over the tatami) | mid | high */
  async narr(text, where = 'mid', { keep = false, extra = 0, cls = '' } = {}) {
    const n = this.narrEl, p = el('p', cls);
    p.append(...text.split('\n').map(s => el('span', '', s)));
    n.className = `${where} on`;
    n.replaceChildren(p);
    this.live.textContent = text;
    void p.offsetWidth;
    p.classList.add('in');
    await this.stage.wait(reading(text, this.T.lang) + .45 + extra);
    if (!keep) await this.clear();
  }
  async clear(sec = .3) { const p = this.narrEl.firstElementChild; if (!p) return; p.classList.remove('in'); await this.stage.wait(sec, true); if (this.narrEl.firstElementChild === p) this.narrEl.replaceChildren(); }

  // ── the last call and response

  call(a, b = '') {
    for (const e of this.calls.children) { e.classList.remove('in'); setTimeout(() => e.remove(), 600); }
    if (!a) return;
    const x = el('p', 'a', a), y = el('p', 'b', b);
    this.calls.append(x, y); void x.offsetWidth; x.classList.add('in');
    this.live.textContent = `${a} ${b}`;
    if (b) this.stage.wait(1, true).then(() => y.classList.add('in'));
  }

  // ── the diary

  page(e, { quick = false, slow = false } = {}) {
    const b = this.pageEl;
    if (!e) { b.classList.remove('on'); return; }
    b.className = `${quick ? 'quick ' : ''}${slow ? 'slow ' : ''}age${e.s ?? 0} on`;
    const write = (tag, s) => { const x = el(tag); x.append(...(this.T.lang === 'ja' ? upright(s) : [s])); return x; };
    b.replaceChildren(write('h2', e.head), ...e.body.map((s, i) => { const p = write('p', s); p.style.setProperty('--i', i); return p; }));
    // a long day is written smaller
    b.style.fontSize = '';
    let size = parseFloat(getComputedStyle(b).fontSize);
    while (size > 11 && (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1)) b.style.fontSize = `${size -= .5}px`;
    if (!quick) this.live.textContent = [e.head, ...e.body].join(' ');
  }
  note(text, by) { const n = this.noteEl; n.classList.toggle('on', !!text); if (text) n.replaceChildren(el('p', '', text), el('small', '', by)); }

  /** Read the diary at one's own pace. */
  read(entries, at = 0) {
    return new Promise(done => {
      const { T, stage, sound } = this, nav = $('#nav'), [prev, count, next, close] = nav.children;
      let i = at, busy = false;
      [prev.textContent, next.textContent, close.textContent] = [T.diaryNav.prev, T.diaryNav.next, T.diaryNav.close];
      const show = () => { this.page(entries[i].text); this.note(entries[i].note && T.note, T.noteBy); count.textContent = `${i + 1} / ${entries.length}`; prev.disabled = i === 0; next.disabled = i === entries.length - 1; stage.s.flower = entries[i].note ? 1 : 0; };
      const go = async d => {
        if (busy || !entries[i + d]) return;
        busy = true; this.page(null); this.note(null); stage.s.flower = 0; sound.page();
        const s = stage.s;
        if (d > 0) { s.entry = entries[i].pic; s.next = entries[i + 1].pic; await stage.tween(.55, q => { s.turn = q; }); s.entry = s.next; } else { s.next = entries[i].pic; s.entry = entries[i - 1].pic; await stage.tween(.55, q => { s.turn = 1 - q; }); }
        s.turn = 0; i += d; show(); busy = false;
      };
      const key = e => { if (e.key === 'ArrowRight') go(T.lang === 'ja' ? -1 : 1); else if (e.key === 'ArrowLeft') go(T.lang === 'ja' ? 1 : -1); else if (e.key === 'Escape') out(); };
      const out = () => { removeEventListener('keydown', key); nav.classList.remove('on'); this.page(null); this.note(null); done(); };
      prev.onclick = () => go(-1); next.onclick = () => go(1); close.onclick = out;
      addEventListener('keydown', key);
      stage.s.entry = entries[i].pic; stage.s.turn = 0; nav.classList.add('on'); show();
    });
  }

  // ── title, menu, end

  title({ resume, friend }) {
    return new Promise(done => {
      const { T } = this, t = this.titleEl, start = $('#b-start'), cont = $('#b-resume'), lang = $('#b-lang');
      $('#tagline').textContent = T.tagline; start.textContent = resume ? T.restart : T.start; cont.textContent = T.resume; lang.textContent = T.other; lang.lang = T.lang === 'ja' ? 'en' : 'ja';
      $('#soundnote').textContent = friend || T.sound;
      cont.hidden = !resume;
      start.classList.toggle('quiet', !!resume);
      t.classList.add('on');
      const go = v => { t.classList.remove('on'); document.activeElement?.blur?.(); done(v); };
      start.onclick = () => go('start'); cont.onclick = () => go('resume'); lang.onclick = () => this.onlang?.();
      this.leave = () => go('gone');
    });
  }

  muted(m) {
    const b = $('#b-sound');
    b.classList.toggle('off', m); b.setAttribute('aria-label', m ? this.T.soundOn : this.T.soundOff); b.setAttribute('aria-pressed', String(!m));
  }

  openMenu() {
    const { T } = this, d = $('#menu');
    if (!d.showModal) { if (confirm(T.backToTitle)) location.reload(); return; }
    $('#m-title').textContent = T.backToTitle; $('#m-close').textContent = T.close; $('#m-credits').textContent = T.credits;
    $('#m-title').onclick = () => location.reload(); $('#m-close').onclick = () => d.close();
    d.onclick = e => { if (e.target === d) d.close(); };
    d.showModal();
  }

  /** Words around the graph. */
  axis(words) {
    const a = $('#axis');
    a.classList.toggle('on', !!words);
    if (words) [...a.children].forEach((p, i) => { p.textContent = words[i] || ''; });
  }

  /** The last card. Resolves with 'again' or 'diary'. */
  end({ rows, foot, share }) {
    return new Promise(done => {
      const { T } = this, e = this.endEl;
      $('#e-head').textContent = T.end.head;
      $('#e-rows').replaceChildren(...rows.map(([k, val]) => { const d = el('div'); d.append(el('dt', '', k), el('dd', '', val)); return d; }));
      $('#e-foot').textContent = foot;
      const [d, s, a] = [$('#e-diary'), $('#e-share'), $('#e-again')];
      d.textContent = T.end.diary; s.textContent = T.end.share; a.textContent = T.end.again;
      const go = x => { e.classList.remove('on'); done(x); };
      d.onclick = () => go('diary'); a.onclick = () => go('again');
      s.onclick = async () => {
        try { if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share(share); return; } } catch (x) { if (x?.name === 'AbortError') return; }
        try { await navigator.clipboard.writeText(`${share.text}\n${share.url}`); s.textContent = T.end.copied; } catch { prompt(T.end.share, `${share.text} ${share.url}`); }
        setTimeout(() => { s.textContent = T.end.share; }, 1800);
      };
      e.classList.add('on');
    });
  }
}
