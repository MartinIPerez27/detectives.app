import { CATEGORIES } from './categories';

export const RACE_SECONDS = 90;
export const RACE_PENALTY = 10;
export const RACE_COINS = 5;
/** Seconds won by solving a case of this width. */
export const raceBonus = (cols: number) => cols * 6;

/** Small cases that grow: two of 2 columns, four of 3, then 4. Category and case are random. */
export function raceCase(solved: number, rand: () => number = Math.random) {
  const block = solved < 2 ? 0 : solved < 6 ? 1 : 2;
  return {
    category: CATEGORIES[Math.floor(rand() * CATEGORIES.length)],
    id: block * 200 + 1 + Math.floor(rand() * 200),
  };
}
