import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CULPRIT_SEED, culpritCategory, fits, mystery } from './culprit';
import { buildLevel } from './generator';

test('the statements point at exactly one suspect, in every difficulty', () => {
  for (const n of [1, 2, 201, 402, 603, 804, 1000]) {
    const { id } = culpritCategory(n);
    const level = buildLevel(id, JSON.parse(readFileSync(`data/facts/${id}.json`, 'utf8')), n, CULPRIT_SEED);
    const m = mystery(level);
    const suspects = level.rows[0].values.map((_, i) => i).filter((i) => m.statements.every((s) => fits(level, s, i)));
    assert.deepEqual(suspects, [m.culprit], `case ${n}`);
    assert.deepEqual(mystery(level), m);
    if (n > 800) assert.ok(m.statements.length >= 2, `case ${n} has one witness`);
  }
});
