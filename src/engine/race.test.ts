import { test } from 'node:test';
import assert from 'node:assert/strict';
import { raceCase } from './race';
import { tier } from './generator';

test('race cases start tiny and grow, staying within four columns', () => {
  for (const [solved, cols] of [[0, 2], [1, 2], [2, 3], [5, 3], [6, 4], [40, 4]]) {
    for (const r of [0, 0.999999]) {
      const { category, id } = raceCase(solved, () => r);
      assert.ok(category);
      assert.equal(tier(id).cols, cols, `after ${solved} solved`);
    }
  }
});
