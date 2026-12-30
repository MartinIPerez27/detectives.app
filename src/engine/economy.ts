export const PRICES = { cell: 40, life: 60, clue: 25, extraLife: 500, theme: 1000 };
export const START_COINS = 150;

/** Visual themes recolour the backdrop. */
export const THEMES = [
  { id: 'carmesi', name: 'Carmesí Archivo', bg: '#2b3440', dot: '#364150' },
  { id: 'ambar', name: 'Ámbar Clásico', bg: '#46382a', dot: '#564634' },
  { id: 'cian', name: 'Cian Forense', bg: '#163c48', dot: '#1f4c5a' },
  { id: 'verde', name: 'Verde Táctico', bg: '#23402f', dot: '#2d503b' },
];

export const BLOCKS = ['Básico', 'Intermedio I', 'Intermedio II', 'Avanzado', 'Experto'].map((name, i) => ({
  name, from: i * 200 + 1, to: (i + 1) * 200, coins: [15, 25, 40, 60, 85][i],
}));
export const LEVELS = BLOCKS[BLOCKS.length - 1].to;

export const blockOf = (level: number) => BLOCKS.find((b) => level <= b.to) ?? BLOCKS[BLOCKS.length - 1];

/** `streak` = consecutive perfect cases including this one (0 if this one was not perfect). */
export function reward(level: number, streak: number) {
  const base = blockOf(level).coins;
  const lines: [string, number][] = [[`Caso ${blockOf(level).name}`, base]];
  if (streak > 0) {
    lines.push(['Sin errores', Math.round(base * 0.5)]);
    lines.push([`Racha de ${streak}`, Math.round(base * 0.1 * Math.min(streak, 5))]);
  }
  return { lines, total: lines.reduce((sum, [, v]) => sum + v, 0) };
}
