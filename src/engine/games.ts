import type { Fact } from '../types';

type Rand = () => number;

function shuffle<T>(list: T[], rand: Rand): T[] {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const one = <T,>(list: T[], rand: Rand) => list[Math.floor(rand() * list.length)];

/** Banks (and kind inside them) whose entries are people or characters. */
export const SUSPECT_POOLS: { category: string; kind?: string; who: string }[] = [
  { category: 'futbol', kind: 'jugador', who: 'Futbolista' },
  { category: 'basquet', kind: 'jugador', who: 'Basquetbolista' },
  { category: 'tenis', kind: 'jugador', who: 'Tenista' },
  { category: 'formula1', kind: 'piloto', who: 'Piloto de Fórmula 1' },
  { category: 'deportes', who: 'Deportista' },
  { category: 'historia', who: 'Personaje histórico' },
  { category: 'imperios_antiguos', who: 'Figura de la antigüedad' },
  { category: 'biblia', kind: 'personaje', who: 'Personaje de la Biblia' },
  { category: 'mitologia', who: 'Mitología' },
  { category: 'superheroes', who: 'Personaje de historieta' },
  { category: 'animacion', kind: 'personaje', who: 'Dibujito' },
  { category: 'argentina', kind: 'persona', who: 'Figura argentina' },
  { category: 'tv', kind: 'figura', who: 'Figura de la tele' },
  { category: 'arte', kind: 'artista', who: 'Artista' },
  { category: 'libros', kind: 'autor', who: 'Escritor o escritora' },
];
export const SUSPECT_COINS = [20, 12, 6];

export interface Suspect { answer: string; options: string[]; clues: string[] }

export function suspectRound(who: string, facts: Fact[], rand: Rand = Math.random): Suspect {
  const [answer, ...rest] = shuffle(facts, rand);
  const [a, b] = shuffle(answer.triviaHints, rand);
  return {
    answer: answer.name,
    options: shuffle([answer, ...rest.slice(0, 5)].map((f) => f.name), rand),
    clues: [`${who}: ${a}.`, `También: ${b}.`, `Su nombre empieza con «${answer.name[0]}».`],
  };
}

export interface Moment { year: number; text: string }

export const yearLabel = (y: number) => (y < 0 ? `${-y} a. C.` : String(y));

/** Five moments at least five years apart, so the order is never debatable. */
export function timelineRound(all: Moment[], rand: Rand = Math.random, size = 5): Moment[] {
  const picked: Moment[] = [];
  for (const m of shuffle(all, rand)) {
    if (picked.every((p) => Math.abs(p.year - m.year) >= 5)) picked.push(m);
    if (picked.length === size) break;
  }
  return picked;
}

export interface Group { why: string; members: string[]; others: { name: string; why: string }[] }
export interface Intruder { options: string[]; answer: string; explain: string }

export function intruderRound(groups: Group[], rand: Rand = Math.random): Intruder {
  const group = one(groups, rand);
  const other = one(group.others, rand);
  return {
    options: shuffle([...shuffle(group.members, rand).slice(0, 3), other.name], rand),
    answer: other.name,
    explain: `Los otros tres ${group.why}; ${other.name} ${other.why}.`,
  };
}
