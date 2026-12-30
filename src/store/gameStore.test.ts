import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSave } from './gameStore';

test('a version 1 save keeps its solved cases in the same difficulty', () => {
  const done = { geografia: { 1: { perfect: true, seconds: 3 }, 21: { perfect: false, seconds: 9 }, 156: { perfect: true, seconds: 40 } } };
  const save = parseSave(JSON.stringify({ v: 1, coins: 500, done, last: 'geografia:56:2' }))!;
  assert.equal(save.coins, 500);
  assert.deepEqual(Object.keys(save.done.geografia).map(Number), [1, 201, 801]);
  assert.equal(save.last, 'geografia:401');
});
