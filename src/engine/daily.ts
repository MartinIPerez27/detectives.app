import { CATEGORIES } from './categories';

/** Local calendar day, "2026-12-30". */
export const today = (now = new Date()) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

const dayNumber = (day: string) => Math.round(Date.parse(`${day}T00:00:00Z`) / 86_400_000);

/** The same case for everyone on a given day: another category each day, medium difficulty. */
export function dailyCase(day: string) {
  const n = dayNumber(day);
  return { category: CATEGORIES[n % CATEGORIES.length], id: 401 + ((n * 37) % 400) };
}

/** Consecutive days solved, counting back from today (or yesterday, if today is still pending). */
export function dailyStreak(solved: string[], day: string): number {
  const days = new Set(solved.map(dayNumber));
  let n = dayNumber(day);
  if (!days.has(n)) n--;
  let streak = 0;
  while (days.has(n - streak)) streak++;
  return streak;
}
