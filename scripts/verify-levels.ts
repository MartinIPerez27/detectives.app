// Fails (exit 1) unless every case the app can build has exactly one solution without its extra clues.
import { readFileSync } from 'node:fs';
import { CATEGORIES } from '../src/engine/categories';
import { CULPRIT_SEED, culpritCategory, fits, mystery } from '../src/engine/culprit';
import { LEVELS } from '../src/engine/economy';
import { buildLevel } from '../src/engine/generator';
import { boardOf, countSolutions, holds } from '../src/engine/solver';
import type { Fact } from '../src/types';

let bad = 0;
let total = 0;
let slowest = 0;
let slowestCase = '';
for (const { id } of CATEGORIES) {
  const facts: Fact[] = JSON.parse(readFileSync(`data/facts/${id}.json`, 'utf8'));
  for (let n = 1; n <= LEVELS; n++) {
    const start = performance.now();
    const level = buildLevel(id, facts, n);
    const took = performance.now() - start;
    if (took > slowest) { slowest = took; slowestCase = `${id} #${n}`; }
    if (took > 1000) console.log(`slow: ${id} #${n} ${Math.round(took)} ms`);
    total++;
    const truthful = level.clues.every((c) => holds(c, c.refs.map(([r, v]) => level.solution[r][v])));
    const count = countSolutions(boardOf(level.cols, level.solution), level.clues.filter((c) => !c.know && !c.hidden));
    const groups = level.rows.flatMap((r) => r.values.map((v) => facts.find((f) => f.id === v.id)?.group).filter(Boolean));
    if (new Set(groups).size !== groups.length) { console.error(`${id} #${n}: repeated club/country ${groups}`); bad++; }
    if (!truthful || count !== 1) { console.error(`${id} #${n}: solutions=${count} truthful=${truthful}`); bad++; }
  }
  console.log(id, 'ok');
}
for (let n = 1; n <= LEVELS; n++) {
  const { id } = culpritCategory(n);
  const level = buildLevel(id, JSON.parse(readFileSync(`data/facts/${id}.json`, 'utf8')), n, CULPRIT_SEED);
  const { culprit, statements } = mystery(level);
  const suspects = level.rows[0].values.map((_, i) => i).filter((i) => statements.every((s) => fits(level, s, i)));
  const count = countSolutions(boardOf(level.cols, level.solution), level.clues.filter((c) => !c.know && !c.hidden));
  total++;
  if (count !== 1 || suspects.length !== 1 || suspects[0] !== culprit) { console.error(`culpable #${n}: solutions=${count} suspects=${suspects}`); bad++; }
}
console.log(`${total - bad}/${total} cases with exactly one solution, slowest ${slowestCase} ${Math.round(slowest)} ms`);
process.exit(bad ? 1 : 0);
