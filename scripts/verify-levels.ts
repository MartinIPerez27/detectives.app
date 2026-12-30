// Fails (exit 1) unless every stored level has exactly one solution without its knowledge clues.
import { readFileSync } from 'node:fs';
import { CATEGORIES } from '../src/engine/categories';
import { boardOf, countSolutions, holds } from '../src/engine/solver';
import type { Level } from '../src/types';

let bad = 0;
let total = 0;
for (const { id } of CATEGORIES) {
  const levels: Level[] = JSON.parse(readFileSync(`public/levels/${id}.json`, 'utf8'));
  if (levels.length !== 200) { console.error(`${id}: ${levels.length} levels, expected 200`); bad++; }
  for (const level of levels) {
    total++;
    const truthful = level.clues.every((c) => holds(c, c.refs.map(([r, v]) => level.solution[r][v])));
    const count = countSolutions(boardOf(level.cols, level.solution), level.clues.filter((c) => !c.know && !c.hidden));
    if (!truthful || count !== 1) { console.error(`${id} #${level.id}: solutions=${count} truthful=${truthful}`); bad++; }
  }
}
console.log(`${total - bad}/${total} levels with exactly one solution`);
process.exit(bad ? 1 : 0);
