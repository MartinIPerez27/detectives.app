import type { Category } from '../types';

// To add a category: add data/facts/<id>.json, an entry here and its row phrasing in scripts/generate-levels.ts.
export const CATEGORIES: Category[] = [
  { id: 'geografia', name: 'Geografía', group: 'Historia y Mundo', color: '#3B8EA5', icon: 'globe', columnNoun: 'Viajero' },
  { id: 'mitologia', name: 'Mitología', group: 'Misterio y Fe', color: '#8A6BBF', icon: 'temple', columnNoun: 'Cronista' },
  { id: 'marcas', name: 'Marcas y Logos', group: 'Deportes y Marcas', color: '#C2703D', icon: 'bags', columnNoun: 'Cliente' },
];
