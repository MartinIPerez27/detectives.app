import type { Category, ClueType, Level, Ref } from '../types';
import { CATEGORIES } from './categories';
import { BLOCKS, blockOf } from './economy';
import { holds } from './solver';

export const CULPRIT: Category = { id: 'culpable', name: 'Culpable', group: 'Modos', icon: 'detective', columnNoun: 'Sospechoso', color: '#d94452' };

/** Keeps these boards different from the ones of the same category and number. */
export const CULPRIT_SEED = 1000;

export const culpritCategory = (id: number) => CATEGORIES[id % CATEGORIES.length];

const LOOT = ['la lupa del comisario', 'el alfajor de oro', 'la copa del club', 'las llaves del archivo', 'la torta de cumpleaños', 'el mapa del tesoro', 'el mate de plata', 'la última figurita del álbum', 'el sello del juez', 'las empanadas de la oficina'];

export interface Statement { type: ClueType; ref: Ref; text: string }
export interface Mystery {
  loot: string;
  /** Index in the people row. */
  culprit: number;
  statements: Statement[];
}

const SAYS: Partial<Record<ClueType, (verb: string) => string>> = {
  same: (v) => `Quien lo hizo ${v}.`,
  notSame: (v) => `Quien lo hizo no ${v}.`,
  next: (v) => `Quien lo hizo estaba al lado de quien ${v}.`,
  notNext: (v) => `Quien lo hizo no estaba al lado de quien ${v}.`,
  left: (v) => `Quien lo hizo estaba a la izquierda de quien ${v}.`,
};

/** Does the statement fit this suspect? */
export const fits = (level: Level, s: Statement, suspect: number) =>
  holds({ type: s.type }, [level.solution[0][suspect], level.solution[s.ref[0]][s.ref[1]]]);

export function mystery(level: Level): Mystery {
  let h = level.id * 2654435761;
  const rand = () => ((h = (Math.imul(h ^ (h >>> 13), 0x5bd1e995) + 1) >>> 0) / 4294967296);
  const pick = <T,>(list: T[]) => list[Math.floor(rand() * list.length)];

  const people = level.solution[0];
  // Positional statements cannot tell apart two people in one column.
  const culprit = pick(people.map((m, i) => (people.filter((x) => x === m).length === 1 ? i : -1)).filter((i) => i >= 0));
  const all: Statement[] = level.rows.flatMap((row, r) => (r === 0 ? [] : row.values.flatMap((value, v) => {
    const single = (level.solution[r][v] & (level.solution[r][v] - 1)) === 0;
    return (Object.keys(SAYS) as ClueType[])
      .filter((type) => single || type === 'same' || type === 'notSame')
      .map((type): Statement => ({ type, ref: [r, v], text: SAYS[type]!(row.verb!.replace('{x}', `**${value.label}**`)) }))
      .filter((s) => fits(level, s, culprit));
  })));
  const shuffled = all.map((s) => [rand(), s] as const).sort((a, b) => a[0] - b[0]).map(([, s]) => s);
  // Past the first block, a direct statement is only the last resort.
  if (blockOf(level.id) !== BLOCKS[0]) shuffled.sort((a, b) => Number(a.type === 'same') - Number(b.type === 'same'));
  else shuffled.sort((a, b) => Number(b.type === 'same') - Number(a.type === 'same'));

  const left = (list: Statement[]) => people.map((_, i) => i).filter((i) => list.every((s) => fits(level, s, i)));
  const statements: Statement[] = [];
  // Harder cases take more witnesses: first pass refuses a statement that settles it too soon.
  const block = BLOCKS.indexOf(blockOf(level.id));
  const wanted = block === 0 ? 1 : block < 3 ? 2 : 3;
  for (const patient of [true, false]) {
    for (const s of shuffled) {
      const now = left(statements).length;
      if (now === 1) break;
      const next = left([...statements, s]).length;
      // A statement that names the culprit on its own would make the others pointless.
      const tooStrong = wanted > 1 && (left([s]).length === 1 || (next === 1 && statements.length < wanted - 1));
      if (next < now && !(patient && tooStrong)) statements.push(s);
    }
  }
  for (let i = statements.length - 1; i >= 0; i--) {
    const rest = statements.filter((_, j) => j !== i);
    if (left(rest).length === 1) statements.splice(i, 1);
  }
  return { loot: pick(LOOT), culprit, statements };
}
