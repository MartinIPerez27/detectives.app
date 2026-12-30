import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dailyCase, dailyStreak } from './daily';

test('daily case is stable and changes category from one day to the next', () => {
  assert.deepEqual(dailyCase('2026-12-31'), dailyCase('2026-12-31'));
  assert.notEqual(dailyCase('2026-12-31').category.id, dailyCase('2027-01-01').category.id);
  assert.ok(dailyCase('2027-01-01').id > 400 && dailyCase('2027-01-01').id <= 800);
});

test('daily streak counts consecutive days and survives a pending today', () => {
  const solved = ['2026-12-28', '2026-12-30', '2026-12-31', '2027-01-01'];
  assert.equal(dailyStreak(solved, '2027-01-01'), 3);
  assert.equal(dailyStreak(solved, '2027-01-02'), 3);
  assert.equal(dailyStreak(solved, '2027-01-03'), 0);
});
