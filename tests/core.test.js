import test from 'node:test';
import assert from 'node:assert/strict';
import { SUMMERS, TRUTH, GUESS, LIVES, range, judge, believed, isNew, startFraction, sayMetres, hours, packLegend, unpackLegend } from '../js/core.js';

test('telling the same story again is always believed', () => {
  SUMMERS.forEach((S, s) => S.nights.forEach((ks, n) => ks.forEach(k => {
    for (const prev of [.2, 1, 3, 7, 40]) {
      const p = k === 'N' ? Math.max(1, Math.round(prev)) : prev;
      const j = judge(k, p, range(k, p, s, n));
      assert.equal(j.verdict, 'same'); assert.equal(j.kept, p);
    }
  })));
});

test('just under the limit is believed, just over is not, and being caught changes nothing', () => {
  for (const k of ['L', 'H', 'T']) {
    const r = range(k, 2, 4, 1);
    assert.equal(judge(k, r.hi * .995, r).verdict, 'edge');
    const over = judge(k, r.hi * 1.01, r);
    assert.equal(over.verdict, 'over'); assert.equal(over.kept, 2);
    const under = judge(k, r.lo * .98, r);
    assert.equal(under.verdict, 'under'); assert.equal(under.kept, 2);
  }
});

test('one more helper is always believable', () => {
  for (let prev = 1; prev < 40; prev++) for (const [s, n] of [[3, 0], [3, 1], [4, 0], [4, 1]]) {
    const r = range('N', prev, s, n);
    assert.ok(Number.isInteger(r.hi) && r.hi >= prev + 1);
    assert.ok(believed(judge('N', prev + 1, r).verdict));
  }
});

test('the listener gets harder to fool every summer', () => {
  for (const k of ['L', 'H', 'T', 'N']) {
    const th = SUMMERS.map(S => S.theta[k]).filter(Boolean);
    for (let i = 1; i < th.length; i++) assert.ok(th[i] < th[i - 1], `${k} ${th}`);
  }
});

test('a year away loosens the first night only', () => {
  assert.ok(range('L', 1, 1, 0).hi > 2.9);
  assert.ok(range('L', 1, 1, 1).hi < 1.5);
  assert.equal(range('L', 1, 1, 0).yearly, true);
});

test('each new question is introduced exactly once, on the first night of a summer', () => {
  const seen = [];
  SUMMERS.forEach((S, s) => S.nights.forEach((ks, n) => ks.forEach(k => { if (isNew(s, n, k)) seen.push(k + s); })));
  assert.deepEqual(seen, ['H1', 'T2', 'N3']);
});

test('perfect play never outgrows the picture', () => {
  SUMMERS.forEach((S, s) => {
    for (const k of ['L', 'H']) {
      if (!S.theta[k]) continue;
      let v = 1; const f = startFraction(k, s);
      S.nights.forEach((ks, n) => { if (ks.includes(k)) v = range(k, v, s, n).hi; });
      assert.ok(f * v <= .95, `${k} summer ${s}: ${f * v}`);
      assert.ok(f >= .13);
    }
  });
});

test('numbers read like speech', () => {
  assert.deepEqual(sayMetres(TRUTH), { n: 20, u: 'cm' });
  assert.deepEqual(sayMetres(.9999), { n: 1, u: 'm' });
  assert.deepEqual(sayMetres(999.9), { n: 1, u: 'km' });
  assert.deepEqual(sayMetres(3.44), { n: 3.4, u: 'm' });
  assert.deepEqual(sayMetres(41.6), { n: 42, u: 'm' });
  assert.deepEqual(sayMetres(1240), { n: 1.2, u: 'km' });
  assert.equal(hours(4.3), 4.5); assert.equal(hours(.1), .5);
});

test('a legend survives the trip through a URL', () => {
  const v = { L: 42.3, H: 18.2, T: 9.4, N: 13 }, w = unpackLegend(packLegend(v));
  for (const k of ['L', 'H', 'T']) assert.ok(Math.abs(w[k] / v[k] - 1) < .01);
  assert.equal(w.N, 13);
  for (const bad of ['', 'x', '1-2-3', '<b>-1-1-1', '1-1-1-zzzzzz', null]) assert.equal(unpackLegend(bad), null);
});

test('everyone starts with three chances', () => { assert.equal(LIVES, 3); assert.equal(GUESS.N, 3); });
