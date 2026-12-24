// Every character the game can show must be in the subset fonts (tools/subset-fonts.py).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TEXT, diaryPage } from '../js/text.js';

const have = new Set(JSON.parse(readFileSync(new URL('../assets/fonts/characters.json', import.meta.url), 'utf8')).have);

function* strings(x) {
  if (typeof x === 'string') yield x;
  else if (typeof x === 'function') {
    for (const a of [.2, 1, 3.4, 42, 1200, 25, 'abc', { L: 3, H: 2, T: 4, N: 5 }]) {
      try { yield* strings(x(a, a)); } catch { /* wrong kind of argument */ }
    }
  } else if (x && typeof x === 'object') for (const v of Object.values(x)) yield* strings(v);
}

for (const lang of ['ja', 'en']) {
  test(`${lang}: nothing falls back to a system font`, () => {
    const all = [...strings(TEXT[lang])];
    for (let s = 0; s < 5; s++) for (let n = 0; n < (s === 0 ? 4 : 3); n++) for (const v of ['ok', 'over', 'under']) {
      const x = { prev: 2, now: 3, kept: 3, v, c: .5 }, night = { s, n, day: 9, e: { L: x, H: x }, v: { L: 3, H: 4, T: 5, N: 6 }, nights: 4, yearAgo: 1.1 };
      if (s === 4 && n > 1) continue;
      for (const bed of [false, true]) all.push(...strings(diaryPage(TEXT[lang], { ...night, bed })));
    }
    const missing = new Set(all.join('').match(/[^\x00-\x7f]/gu)?.filter(c => !have.has(c)));
    assert.deepEqual([...missing], []);
  });
}

test('both languages have the same lines', () => {
  const shape = x => (Array.isArray(x) ? x.map(shape) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map(k => [k, shape(x[k])])) : typeof x);
  assert.deepEqual(shape(TEXT.en), shape(TEXT.ja));
});
