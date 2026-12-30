import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reward } from './economy';

test('reward: base, perfect bonus and capped streak', () => {
  assert.equal(reward(1, 0).total, 15);
  assert.equal(reward(112, 5).total, 120);
  assert.equal(reward(112, 30).total, 120);
  assert.equal(reward(200, 1).total, 85 + 43 + 9);
});
