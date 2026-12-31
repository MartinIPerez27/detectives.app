import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SUSPECT_POOLS, intruderRound, suspectRound, timelineRound, type Group, type Moment } from './games';
import type { Fact } from '../types';

const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));

test('every suspect pool gives six different options with the answer and three clues', () => {
  for (const pool of SUSPECT_POOLS) {
    const facts = (read(`data/facts/${pool.category}.json`) as Fact[]).filter((f) => !pool.kind || f.kind === pool.kind);
    const r = suspectRound(pool.who, facts);
    assert.equal(new Set(r.options).size, 6, pool.category);
    assert.ok(r.options.includes(r.answer));
    assert.equal(r.clues.length, 3);
    // A clue must not give the name away.
    for (const f of facts) for (const h of f.triviaHints) assert.ok(!h.includes(f.name), `${pool.category}: «${h}» names ${f.name}`);
  }
});

test('timeline rounds never have two moments close together', () => {
  const all: Moment[] = read('data/juegos/linea.json');
  for (let i = 0; i < 200; i++) {
    const years = timelineRound(all).map((m) => m.year).sort((a, b) => a - b);
    assert.equal(years.length, 5);
    for (let k = 1; k < 5; k++) assert.ok(years[k] - years[k - 1] >= 5);
  }
});

test('an intruder is never one of the group', () => {
  const groups: Group[] = read('data/juegos/intruso.json');
  for (const g of groups) {
    assert.ok(g.members.length >= 3 && g.others.length >= 2, g.why);
    for (const o of g.others) assert.ok(!g.members.includes(o.name), `${g.why}: ${o.name}`);
  }
  const r = intruderRound(groups);
  assert.equal(new Set(r.options).size, 4);
});
