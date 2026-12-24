// The story, from the first summer to the first page.

import { SUMMERS, LIVES, GUESS, TRUTH, isNew, range, judge, believed, startFraction, newGame, moonOn, packLegend, unpackLegend } from './core.js';
import { TEXT, detectLang, diaryPage } from './text.js';
import { Stage } from './stage.js';
import { Sound } from './audio.js';
import { UI, reading } from './ui.js';
import { Hands } from './hands.js';
import { growth } from './art.js';
import { drift, widest, Z_END } from './cosmos.js';
import { clamp, ease, lerp, smooth } from './util.js';

const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(`ohire.${k}`)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(`ohire.${k}`, JSON.stringify(v)); } catch { /* private browsing */ } },
  del(k) { try { localStorage.removeItem(`ohire.${k}`); } catch { /* same */ } },
};

const lang = store.get('lang') || detectLang(), T = TEXT[lang];
document.documentElement.lang = lang;
document.title = `${T.title} — ${T.tagline}`;
const stage = new Stage(document.querySelector('#paper'));
const sound = new Sound(store.get('muted'));
const ui = new UI(stage, sound, T);
const hands = new Hands(document.querySelector('#ui'), stage);
const say = { L: T.len, H: T.len, T: T.dur, N: T.ppl };
let G = null;
globalThis.ohire = { stage, hands, ui, sound, get game() { return G; } };   // for the test bot, and the curious

hands.onidle = () => stage.skip();
ui.muted(sound.muted);
ui.onmute = () => { sound.unlock(); sound.mute(!sound.muted); store.set('muted', sound.muted); ui.muted(sound.muted); };
ui.onlang = () => { store.set('lang', lang === 'ja' ? 'en' : 'ja'); location.reload(); };
for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => sound.unlock(), { passive: true });
document.addEventListener('visibilitychange', () => sound.sleep(document.hidden));

const amb = name => { if (sound.wantAmb !== name) sound.amb(name); };
const seen = {};
const pick = (list, key) => { const i = seen[key] = (seen[key] ?? -1) + 1; return list[i % list.length]; };
const save = () => store.set('game', G);
const known = (s, k) => SUMMERS.slice(0, s).some(S => S.nights.flat().includes(k));
const howTo = k => ui.hint((hands.byKey ? T.keys : T.hint)[k]);
const filled = v => ({ ...GUESS, ...v });

/** Is this really one of our saves? */
function loaded() {
  const g = store.get('game');
  return g && g.v === 1 && Number.isInteger(g.s) && g.s >= 0 && g.s <= 7 && g.val?.L > 0 && Array.isArray(g.log) && (g.s > 0 || g.n > 0) ? g : null;
}

// ───────────────────────────────────────────── before

async function title() {
  const old = loaded(), friend = unpackLegend(new URLSearchParams(location.search).get('f'));
  await stage.go('title', { year: 0, moon: .62, moonY: .37, seed: 1, lang, a: 1, gp: { face: 'smile' }, kid: { age: 5, face: 'look' } }, { come: 1.2 });
  const how = await ui.title({ resume: !!old, friend: friend && T.friend(T.len(friend.L)) });
  sound.unlock(); sound.click();
  if (how === 'resume') { G = old; return; }
  G = newGame(); G.n = 0;
  await prologue();
}

async function prologue() {
  sound.tune(0, 8);
  ui.tone(true);
  amb('river');
  await stage.go('river', { left: 32, width: 118, jump: 0, face: 'tell', gone: 0 });
  const s = stage.s;
  ui.narr(T.prologue[0], 'low', { keep: true });
  const tip = setTimeout(() => ui.hint(T.tap), 1200);
  await stage.wait(1.1);
  sound.splash();
  await stage.to(s, { jump: 1 }, 1.15, ease.linear);
  s.gone = 1; s.face = 'fluster'; sound.splash();
  await stage.wait(2.2);
  await ui.clear();
  await stage.go('ruler', {}, { out: .4, turn: .1, come: .55 });
  await ui.narr(T.prologue[1], 'low');
  await stage.go('you', { face: 'smile' }, { out: .4, turn: .1, come: .55 });
  stage.s.wave = 1;
  await ui.narr(T.prologue[2], 'low');
  stage.s.wave = 0; stage.s.face = 'tell';
  await ui.narr(T.prologue[3], 'low');
  clearTimeout(tip); ui.hint(null);
}

/** The mark on the pillar: one a year. */
async function pillar(s) {
  ui.when(); ui.tone(true);
  amb('day');
  await stage.go('hall', { i: s, mark: 0, words: SUMMERS.map(S => T.mark(S.age)), face: 'smile' });
  await stage.wait(.35);
  sound.scribble(.55);
  await stage.to(stage.s, { mark: 1 }, .7);
  for (const line of T.pillar[s]) await ui.narr(line, 'floor');
}

// ───────────────────────────────────────────── a summer

async function summer() {
  const s = G.s, S = SUMMERS[s];
  if (!G.n) {
    for (const k of ['H', 'T', 'N']) if (known(s, k)) G.val[k] ??= GUESS[k];
    Object.assign(G, { n: 0, lives: LIVES, base: { ...G.val } });
    save();
    await pillar(s);
  }
  let bed = false;
  while (G.n < S.nights.length && !bed) {
    bed = await night(s, G.n);
    G.n++;
    if (!bed) save();
  }
  await goodbye(s, bed);
  G.s++; G.n = 0;
  save();
}

const rest = age => (age === 15 ? { face: 'phone', arms: 'phone' } : { face: 'look', arms: 'rest' });

async function night(s, n) {
  const S = SUMMERS[s], { age } = S, e = {};
  ui.tone(false);
  amb('night');
  await stage.go('night', {
    year: s, moon: moonOn(s, n), seed: s * 5 + n + 1, flies: G.lives, tale: null, g: growth(G.val.L),
    gp: { face: 'smile' }, kid: { age, a: 1, lookX: -.4, lookY: 0, ...rest(age) },
  }, n ? { out: .55, turn: .1, come: .75 } : {});
  ui.hud(true);
  ui.when(T.summer[s], T.date(S.day + n));
  await ui.narr(T.night[n], 'high', { extra: -.6, cls: 'big' });

  let bed = false;
  for (const k of S.nights[n]) {
    await question(k, s, n, e);
    if (G.lives < 1) { bed = true; break; }
    if (s === 0 && n === 0) for (const r of T.rule) await ui.narr(r, 'high');
  }
  G.log.push({ s, n, day: S.day + n, e, v: { ...G.val }, bed, nights: n + 1, yearAgo: G.base.L });

  const { kid, gp } = stage.s;
  if (bed) {
    Object.assign(kid, { face: 'doubt', arms: age > 8 ? 'fold' : 'rest' });
    await ui.say('kid', T.bed[s], { voice: age });
    await stage.to(kid, { a: 0 }, .7);
    gp.face = 'calm';
    await ui.narr(T.noMore, 'high');
  } else if ((s < 4 && n === 0) || (s === 4 && n === S.nights.length - 1)) {
    if (s < 4) { Object.assign(kid, { arms: 'write', face: 'smile', lookY: 1 }); sound.scribble(1.1); await stage.wait(.7); }
    for (const [who, line] of T.secret[s]) {
      if (who === 'gp') { gp.look = 1; gp.face = 'smile'; }
      if (who === 'kid' && s < 4) kid.face = s < 2 ? 'smile' : 'meh';
      await ui.say(who, line, { voice: who === 'gp' ? 'gp' : age });
    }
  }
  return bed;
}

async function goodbye(s) {
  ui.when(T.summer[s], '');
  await stage.go('night', { year: s, moon: .97, seed: s * 5 + 9, flies: 0, gp: { face: 'calm' }, kid: null }, { come: 1 });
  await stage.wait(.4);
  await ui.narr(T.home[s], 'high');
  if (G.val.L > G.base.L * 1.02) await ui.narr(T.grew(T.len(G.base.L), T.len(G.val.L)), 'high');
}

// ───────────────────────────────────────────── one question

/** "+34%", "×2.4", "+3" */
function growthTag(k, now, was) {
  if (k === 'N') { const d = now - was; return d > 0 ? T.plusN(d) : d < 0 ? T.minusN(-d) : T.sameTag; }
  const r = now / was, p = Math.round((r - 1) * 100);
  return r >= 1.95 ? T.times(Math.round(r * 10) / 10) : p > 0 ? T.plus(p) : p < 0 ? T.minus(-p) : T.sameTag;
}

async function question(k, s, n, e) {
  const S = SUMMERS[s], { age } = S, st = stage.s, { kid, gp } = st;
  const fresh = isNew(s, n, k), first = s === 0 && n === 0;
  if (fresh) G.val[k] = G.base[k] = GUESS[k];
  const was = G.val[k] ??= GUESS[k], r = range(k, was, s, n), asked = S.nights.slice(0, n).filter(q => q.includes(k)).length;
  const tale = st.tale = {
    kind: k, value: 0, prev: was, hi: r.hi, g: growth(G.val.L), off: first ? 0 : (Math.random() - .5) * .1,
    scale: k === 'L' || k === 'H' ? startFraction(k, s) / G.base[k] : 1,
    a: 0, arm: 0, marks: 0, tag: '', tagQ: 0, born: [], effort: 0,
    words: { limit: T.marks.limit, prev: first ? T.marks.prevTrue : fresh ? T.marks.prevGuess : r.yearly ? T.marks.prevYear : T.marks.prev },
  };
  st.g = tale.g;
  Object.assign(kid, { face: 'ask', arms: fresh && k === 'H' ? 'up' : 'rest', lookX: -.8, lookY: fresh ? -1 : 0 });

  /** Somebody shows how big it was before. */
  const show = async (who, line, voice) => {
    tale.value = was; tale.tag = say[k](was); tale.effort = k === 'T' || k === 'N' ? .5 : 0;
    stage.to(tale, { a: 1, arm: who === 'gp' ? 1 : 0, tagQ: 1 }, .45);
    await ui.say(who, line, { voice, extra: .5 });
    await stage.to(tale, { a: 0, arm: 0, tagQ: 0 }, .35);
    Object.assign(tale, { value: 0, tag: '', effort: 0 });
  };

  const ask = T.ask[k][s][asked];
  if (fresh) {
    await show('kid', ask, age);
    kid.arms = 'rest'; gp.face = 'tell';
    await ui.say('gp', T.more[k]);
  } else {
    await ui.say('kid', ask, { voice: age, hold: first || r.yearly ? false : true });
    if (first || r.yearly) { gp.face = 'smile'; await show('gp', first ? T.truth : T.lastYear[Object.keys(e).length ? 1 : 0], 'gp'); }
  }
  Object.assign(kid, { face: 'look', lookX: -.6, lookY: -1 });
  gp.face = 'smile';

  // the telling
  const taught = store.get('taught') || {};
  const teach = !taught[k];
  if (teach) { howTo(k); st.hint = { kind: k, a: 0, t0: stage.t }; stage.to(st.hint, { a: 1 }, .4); }
  const late = teach ? null : setTimeout(() => howTo(k), 5200);
  stage.to(tale, { a: 1 }, .3);
  const said = await hands.tell(tale, {
    begin() {
      clearTimeout(late); ui.hush(); ui.hint(null); st.hint = null;
      gp.face = 'tell';
      stage.to(tale, { arm: 1 }, .16);
      if (k === 'T') sound.fight(true);
    },
    change(x) {
      if (k === 'N') { tale.tag = T.ppl(x); tale.tagQ = 1; sound.pop(x); } else if (k !== 'T') sound.stretch(x);
    },
    end(cancelled) {
      sound.stretchEnd(); sound.fight(false);
      if (cancelled) { tale.tag = ''; tale.arm = 0; gp.face = 'smile'; howTo(k); }
    },
  });
  if (teach) store.set('taught', { ...taught, [k]: 1 });
  tale.arm = 1; tale.value = tale.said = said;

  // out loud
  const j = judge(k, said, r), ok = believed(j.verdict), c = clamp(j.c);
  tale.tag = say[k](said);
  sound.click();
  if (k === 'T') stage.to(tale, { effort: 0 }, .4);
  await stage.to(tale, { tagQ: 1 }, .3, ease.back);
  await stage.wait(.3, true);

  // …does it pass?
  const wait = j.verdict === 'same' ? .5 : ok ? .45 + 1.5 * c ** 1.5 : 1.45 + Math.random() * .45;
  Object.assign(kid, { face: 'think', q: 0 });
  sound.think(wait);
  await stage.tween(wait, q => { kid.q = q * (ok ? .15 + c * .8 : 1); if (kid.q > .5) gp.face = 'sweat'; }, ease.linear);
  kid.q = 0;

  tale.note = growthTag(k, said, was);
  tale.noteC = ok ? (j.verdict === 'edge' ? '#ffd76a' : j.verdict === 'same' ? '#cfd8f5' : '#c5e8a8') : '#ff9a86';
  stage.to(tale, { marks: 1 }, .35);
  if (ok) await cheer(j.verdict, k, s, said); else await bust(j.verdict, k, s, r, fresh);

  e[k] = { prev: was, now: said, kept: j.kept, v: j.verdict, c: Math.round(j.c * 1000) / 1000 };
  G.val[k] = j.kept;
  await stage.wait(first ? 1.2 : .55);
  if (first && ok) await stage.wait(.6);
  await stage.to(tale, { a: 0, arm: 0, tagQ: 0 }, .4);
  st.tale = null; st.shout = null;
  Object.assign(kid, { lookX: -.4, lookY: 0, ...rest(age) });
  gp.face = 'smile';
}

/** A line too loud for a speech bubble. */
async function shout(text, c, sec) {
  const o = stage.s.shout = { text, q: 0, c };
  ui.hush(); ui.live.textContent = text;
  await stage.to(o, { q: 1 }, .28, ease.back);
  await stage.wait(sec);
}

async function cheer(verdict, k, s, said) {
  const { kid, gp, tale } = stage.s, { age } = SUMMERS[s];
  if (verdict === 'same') {
    kid.face = s < 3 ? 'smile' : 'meh'; gp.face = 'smile';
    sound.same();
    return ui.say('kid', pick(T.same[s], `same${s}`), { voice: age });
  }
  const edge = verdict === 'edge';
  gp.face = 'laugh';
  sound.next(edge);
  if (age < 12) { kid.face = 'wow'; if (edge || age < 9) kid.arms = 'up'; } else kid.face = edge ? 'grin' : age === 12 ? 'smile' : 'meh';
  if (k === 'N' && said >= 14 && !seen.crowd) { seen.crowd = 1; return ui.say('kid', T.crowd, { voice: age }); }
  if (!edge) return ui.say('kid', pick(T.ok[s], `ok${s}`), { voice: age });
  stage.to(tale, { flare: .4 }, .3).then(() => stage.to(tale, { flare: 0 }, .9));
  return shout(pick(T.edge[s], `edge${s}`), '#ffe08a', 1.5);
}

async function bust(verdict, k, s, r, fresh) {
  const st = stage.s, { kid, gp, tale } = st, { age } = SUMMERS[s];
  Object.assign(kid, { face: 'doubt', arms: age > 8 ? 'fold' : 'rest' });
  gp.face = 'fluster';
  sound.caught();
  const line = verdict === 'under' ? pick(T.under[s], `under${s}`) : fresh ? T.overGuess : r.yearly ? T.overYear[s] : pick(T.over[s], `over${s}`);
  await shout(line, '#ffb09c', 1.5);
  st.shout = null;
  // the story goes back to what it was, and takes a little trust with it
  tale.cry = true;
  G.lives--;
  sound.firefly();
  stage.to(st, { flies: G.lives }, 1.4, ease.in);
  if (k === 'N') tale.value = r.prev; else stage.to(tale, { value: r.prev }, .8);
  tale.tag = say[k](r.prev); tale.note = ''; tale.said = r.prev;
  gp.face = 'sweat';
  await ui.say('gp', T.oops[s]);
  if (!store.get('warned')) { store.set('warned', 1); await stage.to(tale, { a: 0, arm: 0 }, .3); for (const w of T.caughtRule) await ui.narr(w, 'high'); }
}

// ───────────────────────────────────────────── the last summer

async function lastSummer() {
  ui.tone(false); ui.when();
  amb('night');
  const bg = { year: 5, seed: 9, flies: 0, kid: null };
  await stage.go('night', { ...bg, moon: .3, gp: { face: 'calm' } }, { come: 1.2 });
  await stage.wait(.5);
  await ui.narr(T.empty[0], 'high');
  await stage.go('night', { ...bg, moon: .55, seed: 11, gp: { face: 'calm' } }, { out: .5, turn: .05, come: .6 });
  await ui.narr(T.empty[1], 'high');
  await stage.go('night', { ...bg, moon: .8, seed: 13, gp: { face: 'sleep' } }, { out: .5, turn: .05, come: .6 });
  await ui.narr(T.empty[2], 'high');
  ui.narr(T.years, 'high', { extra: 3.4, cls: 'big' });
  for (let i = 0; i < 13; i++) { stage.s.moon = [.1, .35, .6, .85, 1, .7, .4][i % 7]; stage.s.seed = 20 + i; await stage.wait(.33, true); }
  await ui.clear();

  const z0 = Math.log10(G.val.L), kid = { age: 28, a: 0, face: 'smile', lookX: -.5 };
  await stage.go('cosmos', { z: z0, z0, len: 0, arm: 0, fishA: 1, sky: 0, free: 0, gp: { face: 'sleep' }, kid }, { come: 1.2 });
  await stage.wait(1);
  ui.when(T.summer[5], '');
  await stage.to(kid, { a: 1 }, 1.1);
  for (const [who, line] of T.last) {
    if (who === 'gp') { stage.s.gp.face = 'smile'; stage.s.gp.look = 1; }
    await ui.say(who, line, { voice: who === 'gp' ? 'gp' : 28, extra: .3 });
  }
  await lastTelling(z0);
  G.s = 6; save();
}

async function lastTelling(z0) {
  const s = stage.s, { gp, kid } = s, STEP = 2.3, lines = T.scale.filter(([z]) => z > z0 + .25);
  const keys = [z0, ...lines.map(l => l[0]), Z_END];
  const reach = h => { const i = Math.min(keys.length - 2, Math.floor(h / STEP)); return lerp(keys[i], keys[i + 1], clamp(h / STEP - i)); };
  let h = 0, said = 0, nudged = 0, lifted = 0, slow = 0;
  s.free = 1; gp.look = 0; kid.lookY = -1; kid.face = 'look';
  ui.when(); howTo('free');
  const arms = hands.free();
  await new Promise(done => {
    const stop = stage.every(dt => {
      const near = k => 1 - Math.exp(-dt * k);
      if (arms.down) {
        if (!s.arm) { ui.hint(null); ui.hush(); gp.face = 'tell'; }
        const full = widest(stage.L, drift(stage.L, s.z)) / stage.L.tw, want = h > 0 ? 1 : clamp(arms.reach / full, .06, 1);
        s.len += (want - s.len) * near(16); s.arm = Math.min(1, s.arm + dt * 6);
        if (want > .93) {
          if (!h) { ui.hint(null); ui.hush(); gp.face = 'laugh'; kid.face = 'smile'; sound.tune(0, 16, { style: 'slow', bpm: 96, g: .1, t: .2 }); }
          h += dt;
        }
      }
      s.z += (reach(h) - s.z) * near(3.4);
      slow += ((arms.down && h ? 1 : .15) - slow) * near(3);
      if (h) sound.rise(s.z * .5, slow);
      ui.tone(s.z > 26.35);
      while (said < lines.length && s.z > lines[said][0] - .06) { ui.call(lines[said][1], lines[said][2]); said++; }
      const over = h > STEP * (keys.length - 1) + 1.4;
      if (arms.lifted > lifted && !over) {
        lifted = arms.lifted;
        if (s.z < 8.8 && nudged < T.nudge.length) { ui.call(); ui.say('kid', T.nudge[nudged++], { voice: 28, hold: true }); if (!h) howTo('free'); return; }
      } else if (!over) return;
      stop(); arms.end(); done();
    });
  });
  G.z = s.z; G.line = (lines[said - 1] || T.scale[0])[1];
  ui.hint(null); ui.hush(); sound.riseEnd();
  await stage.wait(1.4, true);
  ui.call(T.thisBig);
  await stage.wait(3.2);
  ui.call();
  await stage.wait(.4, true);

  // everything comes back to where it was
  gp.face = 'calm'; kid.lookY = 0;
  const from = s.z;
  sound.quiet(2.2);
  stage.to(s, { fishA: 0 }, 1.2);
  await stage.tween(3.6, q => { s.z = lerp(from, z0, q); ui.tone(s.z > 26.35); s.sky = smooth(.86, 1, q); s.arm = 1 - smooth(.1, .5, q); }, ease.inOut);
  Object.assign(s, { len: 0, arm: 0, sky: 1, free: 0, z: z0 });
  Object.assign(stage.paper.look, { bg: 1, paper: '#1a2448', vig: .45 });
  await stage.wait(1.5, true);
  kid.lookX = -.7; gp.look = 1;
  await ui.say('kid', T.answer[0], { voice: 28, extra: .5 });
  kid.face = 'tear'; gp.face = 'smile';
  await ui.say('kid', T.answer[1], { voice: 28, extra: 1 });
  gp.face = 'laugh';
  await stage.wait(2.2, true);
}

// ───────────────────────────────────────────── the notebook

function notebook() {
  const out = [{ pic: { kind: 'day0' }, text: { ...T.first, s: 0 } }];
  for (const d of G.log) out.push({ pic: { s: d.s, n: d.n, v: d.v, label: T.len(d.v.L) }, text: { ...diaryPage(T, { ...d, v: filled(d.v) }), s: d.s } });
  if (G.line) out.push({ pic: { kind: 'last' }, text: { ...T.lastPage(G.line), s: 5 }, note: true });
  return out;
}

async function epilogue() {
  const [first, ...rest] = notebook(), last = rest[rest.length - 1]?.note ? rest.pop() : null, cover = { pic: { kind: 'cover', words: T.cover } };
  ui.when(); ui.hud(false); ui.tone(true);
  amb('room');
  await stage.go('paper', {}, { out: 1.6, turn: 1.2, come: .2 });
  for (const line of T.epilogue) await ui.narr(line, 'mid', { extra: .4 });
  await stage.go('diary', { entry: cover.pic, turn: 0, flower: 0 }, { out: .1, turn: .05, come: 1.1 });
  let playing = true;
  (async () => { while (playing) await stage.wait(sound.tune(0, 16, { bpm: 104, g: .055 }) + 1.5, true); })();
  await stage.wait(3);

  const flip = async (to, sec = .85, back = false) => {
    const s = stage.s;
    ui.page(null); sound.page(sec < .3 ? .07 : .13);
    if (back) { s.next = s.entry; s.entry = to.pic; await stage.tween(sec, q => { s.turn = 1 - q; }, ease.sine); } else { s.next = to.pic; await stage.tween(sec, q => { s.turn = q; }, ease.sine); s.entry = to.pic; }
    s.turn = 0;
  };
  const read = (to, k) => stage.wait(reading(to.text.head + to.text.body.join(''), lang) * .92 * k + .8);

  for (const [i, e] of rest.entries()) {
    await flip(e, Math.max(.5, .95 - i * .05));
    ui.page(e.text);
    await read(e, Math.max(.6, 1 - i * .035));
  }
  if (last) {
    ui.page(null);
    for (let i = 0; i < 7; i++) await flip({ pic: { kind: 'blank' } }, .17);   // the years nobody came
    await stage.wait(.5, true);
    await flip(last, 1.1);
    ui.page(last.text, { slow: true });
    await read(last, 1.15);
    playing = false; sound.quiet(1.6);
    sound.scribble(1.5);
    await stage.to(stage.s, { flower: 1 }, 1.7, ease.linear);
    ui.note(T.note, T.noteBy);
    await stage.wait(4.4);
    ui.note(null); ui.page(null);
    await stage.to(stage.s, { flower: 0 }, .3);
  }
  playing = false; sound.quiet(1.2);
  // back to the front, and the fish shrinks as we go
  for (const e of [...rest].reverse()) await flip(e, .15, true);
  await flip(cover, .7, true);
  await stage.wait(.5, true);
  await ui.narr(T.stuck, 'under', { extra: .3 });
  ui.narr(T.peel, 'under', { extra: .6 });
  sound.peel();
  await stage.wait(.45, true);
  await flip(first, 1.6);
  await ui.clear(.05);
  sound.tune(8, 8, { style: 'slow', bpm: 88, g: .1, t: .5 });
  ui.page(first.text, { slow: true });
  await stage.wait(6, true);
  await stage.wait(5.5);
  ui.page(null);
  await stage.go('paper', {}, { out: 1.3, turn: .05, come: .1 });
  await ui.narr(T.proverb, 'mid', { extra: 1.6, cls: 'big' });
}

async function ending() {
  const v = filled(G.val), best = Math.max(store.get('best') || 0, v.L), book = notebook();
  store.set('best', best);
  G.s = 7; save();      // the card stays until a new story begins
  amb('day'); ui.tone(true); ui.hud(false);
  const axis = [T.end.graph, T.len(TRUTH), T.len(v.L)];
  const card = {
    rows: [[T.end.L, T.len(v.L)], [T.end.H, T.len(v.H)], [T.end.T, T.dur(v.T)], [T.end.N, T.ppl(v.N)]],
    foot: `${T.end.nights(G.log.length)}　${T.end.best} ${T.len(best)}`,
    share: { title: T.title, text: T.share(v), url: `${document.querySelector('link[rel=canonical]').href}?f=${packLegend(v)}` },
  };
  let once = false;
  for (;;) {
    await stage.go('end', { nights: G.log, q: once ? 1 : 0, off: once ? 1 : 0 }, { come: .8 });
    ui.axis(axis);
    if (!once) { sound.tune(12, 4); await stage.to(stage.s, { q: 1 }, 2.4, ease.linear); await stage.wait(.25, true); if (G.line) { sound.rise(3, 1); stage.to(stage.s, { off: 1 }, .7, ease.in).then(() => sound.riseEnd()); } }
    once = true;
    if (await ui.end(card) === 'again') { store.del('game'); location.reload(); return; }
    ui.axis(null);
    await stage.go('diary', { entry: book[0].pic, turn: 0, flower: 0 }, { out: .3, turn: .05, come: .4 });
    await ui.read(book);
  }
}

// ───────────────────────────────────────────── go

async function main() {
  const fonts = Promise.all(['Yusei', 'Yomogi', 'Klee', 'Kurenaido'].map(f => document.fonts.load(`20px ${f}`, 'あA1')));
  await Promise.race([fonts, new Promise(r => setTimeout(r, 3000))]).catch(() => {});
  document.documentElement.classList.add('ready');
  await title();
  ui.hud(true);
  while (G.s < SUMMERS.length) await summer();
  if (G.s === SUMMERS.length) await lastSummer();
  if (G.s < 7) await epilogue();
  await ending();
}
main();
