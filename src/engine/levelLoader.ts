import type { Fact, Level } from '../types';
import { buildLevel } from './generator';

// One chunk per bank; the service worker precaches them all.
const banks = import.meta.glob<Fact[]>('../../data/facts/*.json', { import: 'default' });

export const loadFacts = (category: string) => banks[`../../data/facts/${category}.json`]();

export async function loadLevel(category: string, id: number, seed = 0): Promise<Level> {
  const facts = await loadFacts(category);
  // Let "Abriendo expediente" paint before the solver takes the thread.
  await new Promise((done) => setTimeout(done, 30));
  return buildLevel(category, facts, id, seed);
}
