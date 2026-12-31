import { useSyncExternalStore } from 'react';
import { START_COINS, THEMES, reward } from '../engine/economy';
import { RACE_COINS } from '../engine/race';

const KEY = 'detectives_v1';

export interface Progress {
  /** "row:value" of every confirmed value. */
  placed: string[];
  /** "row:col" -> value ids the player crossed out. */
  notes: Record<string, string[]>;
  lives: number;
  errors: number;
  seconds: number;
  /** Restarted after losing: no perfect bonus. */
  retried: boolean;
  /** Paid to see the hidden clue. */
  revealed?: boolean;
}

export interface Save {
  v: 2;
  coins: number;
  done: Record<string, Record<string, { perfect: boolean; seconds: number }>>;
  streak: number;
  bestStreak: number;
  current: Record<string, Progress>;
  last: string | null;
  /** Solved daily cases by date. */
  daily: Record<string, { seconds: number; perfect: boolean }>;
  /** Consecutive rounds won in each side game. */
  games: Record<string, { streak: number; best: number }>;
  /** Most cases solved in one race against the clock. */
  raceBest: number;
  /** Face the player chose. */
  avatar: string;
  extraLife: boolean;
  themes: string[];
  theme: string;
  sound: boolean;
  vibration: boolean;
}

const fresh = (): Save => ({
  v: 2, coins: START_COINS, done: {}, streak: 0, bestStreak: 0, current: {}, last: null, daily: {}, raceBest: 0, games: {}, avatar: '',
  extraLife: false, themes: [THEMES[0].id], theme: THEMES[0].id, sound: true, vibration: true,
});

const isObject = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);

/** Version 1 had 200 cases per category: each block now starts at a multiple of 200. */
function fromV1(save: Save): Save {
  const firsts = [1, 21, 56, 106, 156];
  const move = (id: number) => {
    const block = firsts.filter((f) => id >= f).length - 1;
    return block * 200 + id - firsts[block] + 1;
  };
  const done = Object.fromEntries(Object.entries(save.done).map(([cat, levels]) => [cat, Object.fromEntries(Object.entries(levels).map(([id, r]) => [move(Number(id)), r]))]));
  const [cat, id] = save.last?.split(':') ?? [];
  return { ...save, v: 2, done, current: {}, last: cat ? `${cat}:${move(Number(id))}` : null };
}

/** Accepts only our own shape; anything unexpected keeps the default. */
export function parseSave(text: string): Save | null {
  try {
    const raw: unknown = JSON.parse(text);
    if (!isObject(raw) || (raw.v !== 1 && raw.v !== 2)) return null;
    const out: Record<string, unknown> = { ...fresh() };
    for (const [key, def] of Object.entries(out)) {
      const value = raw[key];
      if (key === 'last') out[key] = typeof value === 'string' ? value : null;
      else if (Array.isArray(def)) { if (Array.isArray(value)) out[key] = value.filter((x) => typeof x === 'string'); }
      else if (isObject(def)) { if (isObject(value)) out[key] = value; }
      else if (typeof value === typeof def) out[key] = value;
    }
    return raw.v === 1 ? fromV1(out as unknown as Save) : (out as unknown as Save);
  } catch {
    return null;
  }
}

const read = () => { try { return parseSave(localStorage.getItem(KEY) ?? ''); } catch { return null; } };
let state: Save = read() ?? fresh();
const listeners = new Set<() => void>();

export function update(patch: Partial<Save> | ((s: Save) => Partial<Save>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked: keep playing */ }
  listeners.forEach((l) => l());
}

export const getSave = () => state;
export const useSave = () =>
  useSyncExternalStore((l) => (listeners.add(l), () => void listeners.delete(l)), getSave);

export const maxLives = (s: Save) => (s.extraLife ? 4 : 3);
export const newProgress = (retried = false): Progress => ({ placed: [], notes: {}, lives: maxLives(state), errors: 0, seconds: 0, retried });

export function spend(price: number): boolean {
  if (state.coins < price) return false;
  update({ coins: state.coins - price });
  return true;
}

export function saveProgress(key: string, p: Progress) {
  // The daily case is not "the case to continue", and only today's half-played one is kept.
  const daily = key.startsWith('diario:');
  update((s) => ({
    current: { ...Object.fromEntries(Object.entries(s.current).filter(([k]) => !daily || !k.startsWith('diario:'))), [key]: p },
    last: daily ? s.last : key,
  }));
}

/** Records a solved case; coins only the first time. */
export function finishCase(category: string, level: number, p: Progress) {
  const key = `${category}:${level}`;
  const current = { ...state.current };
  delete current[key];
  const previous = state.done[category]?.[level];
  const perfect = p.errors === 0 && !p.retried;
  const streak = previous ? state.streak : perfect ? state.streak + 1 : 0;
  const earned = previous ? { lines: [], total: 0 } : reward(level, perfect ? streak : 0);
  update({
    current,
    last: null,
    streak,
    bestStreak: Math.max(state.bestStreak, streak),
    coins: state.coins + earned.total,
    done: {
      ...state.done,
      [category]: {
        ...state.done[category],
        [level]: { perfect: perfect || !!previous?.perfect, seconds: Math.min(p.seconds, previous?.seconds ?? Infinity) },
      },
    },
  });
  return earned;
}

export function finishRace(solved: number) {
  const record = solved > state.raceBest;
  update((s) => ({ raceBest: Math.max(s.raceBest, solved), coins: s.coins + solved * RACE_COINS }));
  return { record, best: state.raceBest };
}

/** 0 coins = the round was lost. */
export function finishGame(id: string, coins: number) {
  update((s) => {
    const streak = coins ? (s.games[id]?.streak ?? 0) + 1 : 0;
    return { coins: s.coins + coins, games: { ...s.games, [id]: { streak, best: Math.max(streak, s.games[id]?.best ?? 0) } } };
  });
}

export const DAILY_COINS = 100;

/** The daily case pays once per day and does not count towards the category. */
export function finishDaily(day: string, p: Progress) {
  const first = !state.daily[day];
  const lines: [string, number][] = first ? [['Caso del día', DAILY_COINS]] : [];
  update((s) => ({
    current: Object.fromEntries(Object.entries(s.current).filter(([k]) => !k.startsWith('diario:'))),
    daily: first ? { ...s.daily, [day]: { seconds: p.seconds, perfect: p.errors === 0 && !p.retried } } : s.daily,
    coins: s.coins + (first ? DAILY_COINS : 0),
  }));
  return { lines, total: first ? DAILY_COINS : 0 };
}

export const resetSave = () => update(fresh());
