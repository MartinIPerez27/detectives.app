import type { Clue, Ref } from '../types';

/**
 * What the player can see before solving: slots[row] holds the column mask of each value,
 * in no particular order (2 bits = linked cells, a repeated mask = split cell).
 */
export interface Board { cols: number; slots: number[][] }

export const colsOf = (mask: number) => [0, 1, 2, 3, 4, 5].filter((c) => mask & (1 << c));

/** Board implied by a solution. */
export function boardOf(cols: number, solution: number[][]): Board {
  return { cols, slots: solution.map((row) => [...row].sort((a, b) => a - b)) };
}

const bit = (m: number) => 31 - Math.clz32(m); // column of a single-column mask

/** Does this clue hold for these masks (one per ref)? */
export function holds(c: Pick<Clue, 'type' | 'n'>, m: number[]): boolean {
  const [a, b, d] = m;
  switch (c.type) {
    case 'at': return (a & (1 << c.n!)) !== 0;
    case 'notAt': return (a & (1 << c.n!)) === 0;
    case 'same': return (a & b) !== 0;
    case 'notSame': return (a & b) === 0;
    case 'next': return Math.abs(bit(a) - bit(b)) === 1;
    case 'notNext': return Math.abs(bit(a) - bit(b)) !== 1;
    case 'dist': return Math.abs(bit(a) - bit(b)) === c.n;
    case 'left': return bit(a) < bit(b);
    case 'either': return (a & b) !== 0 || (a & d) !== 0;
  }
}

/** Counts solutions, stopping at `limit`. */
export function countSolutions(board: Board, clues: Clue[], limit = 2): number {
  const offset: number[] = [];
  const rowOf: number[] = [];
  const start: number[][] = [];
  board.slots.forEach((row, r) => {
    offset.push(rowOf.length);
    row.forEach(() => {
      rowOf.push(r);
      start.push([...new Set(row)]);
    });
  });
  const caps = board.slots.map((row) => Array.from({ length: board.cols }, (_, c) => row.filter((m) => m & (1 << c)).length));
  const id = ([r, v]: Ref) => offset[r] + v;
  const cons = clues.map((c) => ({ c, v: c.refs.map(id) }));
  const rows = board.slots.map((row, r) => row.map((_, v) => offset[r] + v));
  const copies = board.slots.map((row) => row.reduce((map, m) => map.set(m, (map.get(m) ?? 0) + 1), new Map<number, number>()));
  // Branch first on what the most clues talk about: contradictions show up sooner.
  const degree = rowOf.map((_, i) => cons.filter((c) => c.v.includes(i)).length);

  // Remove every candidate that has no support; false = contradiction.
  function propagate(dom: number[][]): boolean {
    let changed = true;
    const narrow = (i: number, next: number[]) => {
      if (next.length === dom[i].length) return true;
      dom[i] = next;
      changed = true;
      return next.length > 0;
    };
    while (changed) {
      changed = false;
      for (const { c, v } of cons) {
        for (let k = 0; k < v.length; k++) {
          let supported: number[];
          if (v.length === 1) supported = dom[v[0]].filter((x) => holds(c, [x]));
          else if (v.length === 2) {
            const other = dom[v[1 - k]];
            supported = dom[v[k]].filter((x) => other.some((y) => holds(c, k === 0 ? [x, y] : [y, x])));
          } else {
            const [a, b, d] = v.map((i, j) => (j === k ? null : dom[i]));
            supported = dom[v[k]].filter((x) =>
              (a ?? [x]).some((p) => (b ?? [x]).some((q) => (d ?? [x]).some((r) => holds(c, [p, q, r])))));
          }
          if (!narrow(v[k], supported)) return false;
        }
      }
      for (let r = 0; r < caps.length; r++) {
        const vars = rows[r];
        // A slot already taken by as many values as it has places is gone for the rest.
        for (const i of vars) {
          if (dom[i].length !== 1) continue;
          const mask = dom[i][0];
          const taken = vars.filter((j) => dom[j].length === 1 && dom[j][0] === mask).length;
          if (taken > copies[r].get(mask)!) return false;
          if (taken === copies[r].get(mask)!)
            for (const j of vars) if (dom[j].length > 1 && !narrow(j, dom[j].filter((m) => m !== mask))) return false;
        }
        for (let col = 0; col < board.cols; col++) {
          const b = 1 << col;
          const fixed = vars.filter((i) => dom[i].every((m) => m & b));
          const possible = vars.filter((i) => dom[i].some((m) => m & b));
          const cap = caps[r][col];
          if (fixed.length > cap || possible.length < cap) return false;
          for (const i of possible) {
            if (fixed.includes(i)) continue;
            if (fixed.length === cap && !narrow(i, dom[i].filter((m) => !(m & b)))) return false;
            else if (possible.length === cap && !narrow(i, dom[i].filter((m) => m & b))) return false;
          }
        }
      }
    }
    return true;
  }

  let found = 0;
  function solve(dom: number[][]): void {
    if (found >= limit || !propagate(dom)) return;
    let best = -1;
    for (let i = 0; i < dom.length; i++)
      if (dom[i].length > 1 && (best < 0 || dom[i].length * (1 + degree[best]) < dom[best].length * (1 + degree[i]))) best = i;
    if (best < 0) { found++; return; }
    for (const mask of dom[best]) {
      const next = dom.slice();
      next[best] = [mask];
      solve(next);
    }
  }
  solve(start);
  return found;
}
