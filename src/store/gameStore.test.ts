import { test } from 'node:test';
import assert from 'node:assert/strict';
import { finishDaily, getSave, newProgress, parseSave, saveProgress } from './gameStore';

test('a version 1 save keeps its solved cases in the same difficulty', () => {
  const done = { geografia: { 1: { perfect: true, seconds: 3 }, 21: { perfect: false, seconds: 9 }, 156: { perfect: true, seconds: 40 } } };
  const save = parseSave(JSON.stringify({ v: 1, coins: 500, done, last: 'geografia:56:2' }))!;
  assert.equal(save.coins, 500);
  assert.deepEqual(Object.keys(save.done.geografia).map(Number), [1, 201, 801]);
  assert.equal(save.last, 'geografia:401');
});

test('the daily case pays once and does not replace the case to continue', () => {
  saveProgress('geografia:5:1', newProgress());
  saveProgress('diario:2027-01-01:2', newProgress());
  assert.equal(getSave().last, 'geografia:5:1');
  const before = getSave().coins;
  assert.equal(finishDaily('2027-01-01', newProgress()).total, 100);
  assert.equal(finishDaily('2027-01-01', newProgress()).total, 0);
  assert.equal(getSave().coins, before + 100);
  assert.deepEqual(Object.keys(getSave().current), ['geografia:5:1']);
});
