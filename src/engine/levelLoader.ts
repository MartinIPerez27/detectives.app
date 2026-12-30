import type { Level } from '../types';

const cache = new Map<string, Promise<Level[]>>();

export function loadLevels(category: string): Promise<Level[]> {
  let p = cache.get(category);
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}levels/${category}.json`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    });
    p.catch(() => cache.delete(category));
    cache.set(category, p);
  }
  return p;
}
