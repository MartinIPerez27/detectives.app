// Deterministic: a case number always builds the same case, on any device, with no download.
import type { Clue, ClueType, Fact, Level, Ref, Row, Value } from '../types';
import { BLOCKS, blockOf } from './economy';
import { boardOf, countSolutions, holds, colsOf } from './solver';

interface Entity { label: string; icon: string; verb: string; know: string }
interface Spec {
  entity: Entity;
  /** Categories that mix kinds of things (clubs, players) name each one. */
  kinds?: Record<string, Entity>;
  flavor: { label: string; icon: string; verb: string; values: [string, string, string][] };
}

const TRAVEL: Spec['flavor'] = { label: 'Viajó en', icon: 'plane', verb: 'viajó en {x}', values: [['plane', 'avión', 'plane'], ['ship', 'barco', 'ship'], ['train', 'tren', 'train-front'], ['car', 'auto', 'car'], ['bike', 'bici', 'bike'], ['bus', 'micro', 'bus']] };
const PAY: Spec['flavor'] = { label: 'Pagó con', icon: 'wallet', verb: 'pagó con {x}', values: [['cash', 'efectivo', 'banknote'], ['card', 'tarjeta', 'credit-card'], ['phone', 'celular', 'smartphone'], ['gift', 'regalo', 'gift'], ['qr', 'QR', 'qr-code'], ['coins', 'monedas', 'coins']] };
const NOTES: Spec['flavor'] = { label: 'Anotó en', icon: 'book-open', verb: 'anotó en {x}', values: [['book', 'un libro', 'book'], ['scroll', 'un pergamino', 'scroll'], ['map', 'un mapa', 'map'], ['photo', 'fotos', 'camera'], ['audio', 'un audio', 'mic'], ['note', 'una libreta', 'notebook-pen']] };

const DRINK: Spec['flavor'] = { label: 'Tomó', icon: '', verb: 'tomó {x}', values: [['mate', 'mate', 'mate'], ['coffee', 'café', 'hot-beverage'], ['tea', 'té', 'teacup-without-handle'], ['juice', 'jugo', 'beverage-box'], ['soda', 'gaseosa', 'cup-with-straw'], ['milk', 'leche', 'glass-of-milk']] };
const CARRY: Spec['flavor'] = { label: 'Llevaba', icon: '', verb: 'llevaba {x}', values: [['umbrella', 'paraguas', 'umbrella'], ['backpack', 'mochila', 'backpack'], ['glasses', 'anteojos', 'glasses'], ['cap', 'gorra', 'billed-cap'], ['scarf', 'bufanda', 'scarf'], ['watch', 'reloj', 'watch']] };
const PET: Spec['flavor'] = { label: 'Mascota', icon: '', verb: 'tiene {x}', values: [['dog', 'un perro', 'dog-face'], ['cat', 'un gato', 'cat-face'], ['parrot', 'un loro', 'parrot'], ['fish', 'un pez', 'tropical-fish'], ['rabbit', 'un conejo', 'rabbit-face'], ['turtle', 'una tortuga', 'turtle']] };

const SPECS: Record<string, Spec> = {
  tv: {
    entity: { label: 'Tele', icon: '', verb: 'miró: {x}', know: 'miró algo de la tele {x}' },
    kinds: {
      programa: { label: 'Programa', icon: '', verb: 'miró: {x}', know: 'miró un programa {x}' },
      ficcion: { label: 'Ficción', icon: '', verb: 'siguió: {x}', know: 'siguió una ficción {x}' },
      figura: { label: 'Figura', icon: '', verb: 'imitó a {x}', know: 'imitó a alguien {x}' },
    },
    flavor: DRINK,
  },
  animacion: {
    entity: { label: 'Dibujo', icon: '', verb: 'vio: {x}', know: 'vio un dibujo {x}' },
    kinds: {
      dibujo: { label: 'Serie', icon: '', verb: 'vio: {x}', know: 'vio una serie {x}' },
      pelicula: { label: 'Película', icon: '', verb: 'eligió la película {x}', know: 'eligió una película {x}' },
      personaje: { label: 'Personaje', icon: '', verb: 'se disfrazó de {x}', know: 'se disfrazó de un personaje {x}' },
    },
    flavor: CARRY,
  },
  libros: {
    entity: { label: 'Libro', icon: '', verb: 'leyó: {x}', know: 'leyó algo {x}' },
    kinds: {
      libro: { label: 'Libro', icon: '', verb: 'leyó: {x}', know: 'leyó un libro {x}' },
      autor: { label: 'Autor', icon: '', verb: 'recomendó a {x}', know: 'recomendó a alguien {x}' },
    },
    flavor: NOTES,
  },
  arte: {
    entity: { label: 'Obra', icon: '', verb: 'admiró: {x}', know: 'admiró algo {x}' },
    kinds: {
      obra: { label: 'Obra', icon: '', verb: 'admiró: {x}', know: 'admiró una obra {x}' },
      artista: { label: 'Artista', icon: '', verb: 'estudió a {x}', know: 'estudió a un artista {x}' },
    },
    flavor: TRAVEL,
  },
  autos: {
    entity: { label: 'Vehículo', icon: '', verb: 'manejó: {x}', know: 'manejó un vehículo {x}' },
    kinds: {
      marca: { label: 'Marca', icon: '', verb: 'eligió la marca {x}', know: 'eligió una marca {x}' },
      modelo: { label: 'Modelo', icon: '', verb: 'manejó: {x}', know: 'manejó un modelo {x}' },
      moto: { label: 'Moto', icon: '', verb: 'anduvo en moto: {x}', know: 'anduvo en una moto {x}' },
    },
    flavor: PAY,
  },
  decadas: {
    entity: { label: 'Recuerdo', icon: '', verb: 'recordó: {x}', know: 'recordó algo {x}' },
    kinds: {
      objeto: { label: 'Objeto', icon: '', verb: 'guardó: {x}', know: 'guardó un objeto {x}' },
      cultura: { label: 'Ícono', icon: '', verb: 'era fan de {x}', know: 'era fan de un ícono {x}' },
      hecho: { label: 'Hecho', icon: '', verb: 'recordó: {x}', know: 'recordó un hecho {x}' },
    },
    flavor: DRINK,
  },
  comidas: {
    entity: { label: 'Comida', icon: '', verb: 'pidió {x}', know: 'pidió algo {x}' },
    kinds: {
      plato: { label: 'Plato', icon: '', verb: 'cocinó: {x}', know: 'cocinó un plato {x}' },
      postre: { label: 'Postre', icon: '', verb: 'eligió de postre: {x}', know: 'eligió un postre {x}' },
      bebida: { label: 'Bebida', icon: '', verb: 'brindó con: {x}', know: 'brindó con una bebida {x}' },
    },
    flavor: PAY,
  },
  monumentos: {
    entity: { label: 'Lugar', icon: '', verb: 'fotografió: {x}', know: 'fotografió un lugar {x}' },
    kinds: {
      monumento: { label: 'Sitio', icon: '', verb: 'fotografió: {x}', know: 'fotografió un monumento {x}' },
      maravilla: { label: 'Maravilla', icon: '', verb: 'recorrió: {x}', know: 'recorrió una maravilla {x}' },
    },
    flavor: TRAVEL,
  },
  cuerpo: {
    entity: { label: 'Tema', icon: '', verb: 'estudió: {x}', know: 'estudió una parte del cuerpo {x}' },
    kinds: {
      organo: { label: 'Órgano', icon: '', verb: 'estudió: {x}', know: 'estudió un órgano {x}' },
      hueso: { label: 'Hueso', icon: '', verb: 'estudió: {x}', know: 'estudió un hueso {x}' },
      parte: { label: 'Parte', icon: '', verb: 'estudió: {x}', know: 'estudió algo del cuerpo {x}' },
    },
    flavor: CARRY,
  },
  historia: {
    entity: { label: 'Personaje', icon: '', verb: 'estudió a {x}', know: 'estudió al personaje {x}' },
    flavor: NOTES,
  },
  imperios_antiguos: {
    entity: { label: 'Figura', icon: '', verb: 'excavó la historia de {x}', know: 'excavó la historia de la figura {x}' },
    flavor: TRAVEL,
  },
  ciencia_espacio: {
    entity: { label: 'Hallazgo', icon: '', verb: 'presentó a {x}', know: 'expuso sobre el protagonista {x}' },
    flavor: NOTES,
  },
  superheroes: {
    entity: { label: 'Héroe', icon: '', verb: 'coleccionó a {x}', know: 'coleccionó al personaje {x}' },
    flavor: PAY,
  },
  cine_series: {
    entity: { label: 'Título', icon: '', verb: 'vio «{x}»', know: 'vio el título {x}' },
    flavor: PAY,
  },
  videojuegos: {
    entity: { label: 'Juego', icon: '', verb: 'jugó a {x}', know: 'probó el juego {x}' },
    flavor: PAY,
  },
  musica: {
    entity: { label: 'Artista', icon: '', verb: 'escuchó a {x}', know: 'escuchó al artista {x}' },
    flavor: PAY,
  },
  tecnologia: {
    entity: { label: 'Invento', icon: '', verb: 'investigó: {x}', know: 'investigó el invento {x}' },
    flavor: NOTES,
  },
  asesinos_seriales: {
    entity: { label: 'Archivo', icon: '', verb: 'abrió el expediente «{x}»', know: 'abrió el expediente de alguien {x}' },
    flavor: NOTES,
  },
  misterios: {
    entity: { label: 'Enigma', icon: '', verb: 'investigó: {x}', know: 'investigó el caso {x}' },
    flavor: TRAVEL,
  },
  biblia: {
    entity: { label: 'Personaje', icon: '', verb: 'leyó sobre {x}', know: 'leyó sobre el personaje {x}' },
    kinds: {
      personaje: { label: 'Personaje', icon: '', verb: 'leyó sobre {x}', know: 'leyó sobre el personaje {x}' },
      lugar: { label: 'Lugar', icon: '', verb: 'peregrinó a {x}', know: 'peregrinó al lugar {x}' },
      milagro: { label: 'Relato', icon: '', verb: 'escuchó «{x}»', know: 'escuchó el relato {x}' },
    },
    flavor: NOTES,
  },
  deportes: {
    entity: { label: 'Deportista', icon: '', verb: 'entrevistó a {x}', know: 'entrevistó a la figura {x}' },
    flavor: TRAVEL,
  },
  geografia: {
    entity: { label: 'Destino', icon: 'map-pin', verb: 'fue a {x}', know: 'fue al país {x}' },
    kinds: {
      pais: { label: 'Destino', icon: 'map-pin', verb: 'fue a {x}', know: 'fue al país {x}' },
      ciudad: { label: 'Ciudad', icon: '', verb: 'paseó por {x}', know: 'paseó por la ciudad {x}' },
      natural: { label: 'Paisaje', icon: '', verb: 'fotografió: {x}', know: 'fotografió el lugar {x}' },
      provincia: { label: 'Provincia', icon: '', verb: 'recorrió {x}', know: 'recorrió la provincia {x}' },
    },
    flavor: { label: 'Viajó en', icon: 'plane', verb: 'viajó en {x}', values: [['plane', 'avión', 'plane'], ['ship', 'barco', 'ship'], ['train', 'tren', 'train-front'], ['car', 'auto', 'car'], ['bike', 'bici', 'bike'], ['bus', 'micro', 'bus']] },
  },
  marcas: {
    entity: { label: 'Marca', icon: 'tag', verb: 'eligió {x}', know: 'eligió la marca {x}' },
    flavor: { label: 'Pagó con', icon: 'wallet', verb: 'pagó con {x}', values: [['cash', 'efectivo', 'banknote'], ['card', 'tarjeta', 'credit-card'], ['phone', 'celular', 'smartphone'], ['gift', 'regalo', 'gift'], ['qr', 'QR', 'qr-code'], ['coins', 'monedas', 'coins']] },
  },
  mitologia: {
    entity: { label: 'Figura', icon: 'sparkles', verb: 'estudió a {x}', know: 'estudió la figura {x}' },
    flavor: { label: 'Anotó en', icon: 'book-open', verb: 'anotó en {x}', values: [['book', 'un libro', 'book'], ['scroll', 'un pergamino', 'scroll'], ['map', 'un mapa', 'map'], ['photo', 'fotos', 'camera'], ['audio', 'un audio', 'mic'], ['note', 'una libreta', 'notebook-pen']] },
  },
  futbol: {
    entity: { label: 'Figura', icon: '', verb: 'vio a {x}', know: 'admira al futbolista {x}' },
    kinds: {
      seleccion: { label: 'Selección', icon: '', verb: 'gritó los goles de {x}', know: 'sigue a la selección {x}' },
      torneo: { label: 'Torneo', icon: '', verb: 'vio por tele {x}', know: 'no se pierde el torneo {x}' },
      club: { label: 'Club', icon: '', verb: 'alienta a {x}', know: 'alienta al club {x}' },
      jugador: { label: 'Figura', icon: '', verb: 'vio a {x}', know: 'admira al futbolista {x}' },
    },
    flavor: PAY,
  },
  basquet: {
    entity: { label: 'Figura', icon: '', verb: 'vio a {x}', know: 'admira al basquetbolista {x}' },
    kinds: {
      seleccion: { label: 'Selección', icon: '', verb: 'vio a {x}', know: 'sigue a la selección {x}' },
      equipo: { label: 'Equipo', icon: '', verb: 'alienta a {x}', know: 'alienta al equipo {x}' },
      jugador: { label: 'Figura', icon: '', verb: 'vio a {x}', know: 'admira al basquetbolista {x}' },
    },
    flavor: PAY,
  },
  tenis: {
    entity: { label: 'Tenista', icon: '', verb: 'vio a {x}', know: 'admira a quien juega al tenis {x}' },
    kinds: {
      jugador: { label: 'Tenista', icon: '', verb: 'vio a {x}', know: 'vio en la cancha a la figura {x}' },
      torneo: { label: 'Torneo', icon: '', verb: 'viajó a ver {x}', know: 'viajó a ver el torneo {x}' },
    },
    flavor: TRAVEL,
  },
  formula1: {
    entity: { label: 'Piloto', icon: '', verb: 'sigue a {x}', know: 'sigue al piloto {x}' },
    kinds: {
      piloto: { label: 'Piloto', icon: '', verb: 'sigue a {x}', know: 'sigue al piloto {x}' },
      escuderia: { label: 'Escudería', icon: '', verb: 'hincha por {x}', know: 'hincha por la escudería {x}' },
      circuito: { label: 'Circuito', icon: '', verb: 'viajó a {x}', know: 'viajó al circuito {x}' },
    },
    flavor: PAY,
  },
  argentina: {
    entity: { label: 'Argentina', icon: '', verb: 'eligió {x}', know: 'eligió algo muy argentino {x}' },
    kinds: {
      lugar: { label: 'Lugar', icon: '', verb: 'visitó: {x}', know: 'visitó el lugar {x}' },
      comida: { label: 'Comida', icon: '', verb: 'probó: {x}', know: 'probó algo {x}' },
      persona: { label: 'Figura', icon: '', verb: 'admira a {x}', know: 'admira a alguien {x}' },
      simbolo: { label: 'Símbolo', icon: '', verb: 'dibujó: {x}', know: 'dibujó algo {x}' },
    },
    flavor: TRAVEL,
  },
  animales: {
    entity: { label: 'Animal', icon: '', verb: 'vio: {x}', know: 'vio un animal {x}' },
    flavor: NOTES,
  },
};

export const PEOPLE: [string, string][] = [['lucia', 'Lucía'], ['nacho', 'Nacho'], ['tomas', 'Tomás'], ['caro', 'Caro'], ['abril', 'Abril'], ['beto', 'Beto'], ['mora', 'Mora'], ['juli', 'Juli']];

export function tier(level: number) {
  const block = BLOCKS.indexOf(blockOf(level));
  if (block === 0) return { cols: 2, rows: ['people', 'entity'], links: 0, splits: 0, locks: 0, direct: 3 };
  if (block === 1) return { cols: 3, rows: ['people', 'entity', 'flavor'], links: 0, splits: 0, locks: 0, direct: 2 };
  if (block === 2) return { cols: 4, rows: ['people', 'entity', 'flavor'], links: 1, splits: 0, locks: 0, direct: 2 };
  if (block === 3) return { cols: 5, rows: ['people', 'entity', 'flavor', 'flavor2'], links: 1, splits: 1, locks: 1, direct: 1 };
  return { cols: 6, rows: ['people', 'entity', 'flavor', 'flavor2'], links: 2, splits: 2, locks: 2, direct: 1 };
}

function rng(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(list: T[], rand: () => number): T[] {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const fill = (t: string, x: string) => t.replace('{x}', `**${x}**`);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/**
 * Entities come from a shuffled deck that rotates through the whole bank, so nearby cases never
 * share the same ones, and no case repeats a group (club, country, team).
 */
function deal(categoryId: string, facts: Fact[], id: number): { kind: string; chosen: Fact[] } {
  const kinds = [...new Set(facts.map((f) => f.kind ?? ''))];
  const kind = kinds[id % kinds.length];
  const bank = facts.filter((f) => (f.kind ?? '') === kind);
  let position = 0;
  for (let i = 1 + ((id - 1) % kinds.length); i < id; i += kinds.length) position += tier(i).cols;
  const n = tier(id).cols;
  const chosen: Fact[] = [];
  const decks = new Map<number, Fact[]>();
  for (let step = 0; chosen.length < n; step++) {
    const at = position + step;
    const cycle = Math.floor(at / bank.length);
    if (!decks.has(cycle)) decks.set(cycle, shuffle(bank, rng(`${categoryId}:${kind}:deck:${cycle}`)));
    const next = decks.get(cycle)![at % bank.length];
    // After two full decks the bank has too few groups: allow a repeat rather than loop forever.
    const clash = step < bank.length * 2 && next.group && chosen.some((c) => c.group === next.group);
    if (!clash && !chosen.includes(next)) chosen.push(next);
  }
  return { kind, chosen };
}

const inline = (hint: string) => (/^(que|de|del|donde|cuy[oa]|con|a quien|al que|sobre|en (la|el) que|junto|para|tan) /.test(hint) ? hint : `(«${hint}»)`);

export function buildLevel(categoryId: string, facts: Fact[], id: number, attempt = 0): Level {
  const spec = SPECS[categoryId];
  const rand = rng(`${categoryId}:${id}:${attempt}`);
  const t = tier(id);
  const n = t.cols;
  // Every row is independent, so no row can be read off another one.
  const { kind, chosen } = deal(categoryId, facts, id);
  const entity = spec.kinds?.[kind] ?? spec.entity;
  const others = [TRAVEL, PAY, NOTES, DRINK, CARRY, PET].filter((f) => f.label !== spec.flavor.label);
  // Follows the case number, so two cases in a row never share the same extra row.
  const second = others[id % others.length];

  const rows: Row[] = [];
  const solution: number[][] = [];
  const verbs: string[] = [];
  const singles = () => shuffle(Array.from({ length: n }, (_, c) => 1 << c), rand);
  for (const key of t.rows) {
    if (key === 'people') {
      const values: Value[] = shuffle(PEOPLE, rand).slice(0, n + t.splits).map(([v, label]) => ({ id: v, label, visual: { type: 'face', value: v } }));
      const masks = singles();
      masks.push(...singles().slice(0, t.splits));
      rows.push({ key, verb: 'es {x}', label: 'Quién', icon: 'users', values });
      solution.push(masks);
      verbs.push('es {x}');
    } else if (key === 'entity') {
      rows.push({ key, verb: entity.verb, label: entity.label, icon: entity.icon, values: chosen.map((f) => ({ id: f.id, label: f.name, visual: f.visual })) });
      solution.push(singles());
      verbs.push(entity.verb);
    } else {
      const flavor = key === 'flavor2' ? second : spec.flavor;
      const links = key === 'flavor2' ? 0 : t.links;
      const picked = shuffle(flavor.values, rand).slice(0, n - links);
      const free = singles();
      const masks = picked.map((_, i) => (i < links ? free.pop()! | free.pop()! : 0));
      for (let i = links; i < picked.length; i++) masks[i] = free.pop()!;
      rows.push({ key, verb: flavor.verb, label: flavor.label, icon: flavor.icon, values: picked.map(([v, label, icon]) => ({ id: v, label, visual: { type: 'icon', value: icon } })) });
      solution.push(masks);
      verbs.push(flavor.verb);
    }
  }

  const board = boardOf(n, solution);
  const all: Ref[] = rows.flatMap((row, r) => row.values.map((_, v): Ref => [r, v]));
  const mask = ([r, v]: Ref) => solution[r][v];
  const single = (ref: Ref) => colsOf(mask(ref)).length === 1;
  const person = ([r]: Ref) => rows[r].key === 'people';
  const label = ([r, v]: Ref) => rows[r].values[v].label;
  const verb = (ref: Ref) => fill(verbs[ref[0]], label(ref));
  const subject = (ref: Ref) => (person(ref) ? `**${label(ref)}**` : `quien ${verb(ref)}`);

  function text(type: ClueType, refs: Ref[], num?: number): string {
    const [a, b, c] = refs;
    const s = cap(subject(a));
    const col = 'ABCDEF'[num ?? 0];
    switch (type) {
      case 'at': return `${s} está en la posición **${col}**.`;
      case 'notAt': return `${s} no está en la posición **${col}**.`;
      case 'same': return person(b) ? `${s} viaja junto a **${label(b)}**.` : `${s} ${verb(b)}.`;
      case 'notSame': return person(b) ? `${s} no comparte posición con **${label(b)}**.` : `${s} no ${verb(b)}.`;
      case 'next': return `${s} está al lado de ${subject(b)}.`;
      case 'notNext': return `${s} no está al lado de ${subject(b)}.`;
      case 'dist': return `${s} está a ${num} columnas de ${subject(b)}.`;
      case 'left': return `${s} está en alguna posición a la izquierda de ${subject(b)}.`;
      case 'either': return `${s} ${verb(b)} o ${verb(c)}.`;
    }
  }

  const candidates: Clue[] = [];
  const push = (type: ClueType, refs: Ref[], num?: number) => {
    if (holds({ type, n: num }, refs.map(mask))) candidates.push({ type, refs, n: num, text: text(type, refs, num) });
  };
  for (const a of all) {
    for (let c = 0; c < n; c++) { push('at', [a], c); if (n > 2) push('notAt', [a], c); }
    for (const b of all) {
      const samePeople = person(a) && person(b);
      if (a === b || (a[0] === b[0] && !samePeople)) continue;
      // A shared value can only be the predicate, and names read better as the subject.
      if (single(a) && !(person(b) && !person(a)) && !(samePeople && !t.splits)) {
        push('same', [a, b]);
        if (n > 2) push('notSame', [a, b]);
      }
    }
    if (!single(a)) continue;
    for (const b of all) {
      if (a === b || !single(b) || n < 3) continue;
      push('next', [a, b]);
      push('notNext', [a, b]);
      for (let d = 2; d < n; d++) push('dist', [a, b], d);
      if (n > 3) push('left', [a, b]);
    }
  }
  // either/or: a sample is enough, there are far too many.
  if (n > 2) {
    for (let k = 0; k < 40; k++) {
      const [a, b, c] = shuffle(all, rand);
      if (single(a) && !person(b) && !person(c) && a[0] !== b[0] && a[0] !== c[0]) push('either', [a, b, c]);
    }
  }

  // Greedy: take clues until only one solution is left, preferring variety.
  const weight: Record<ClueType, number> = { at: 1, same: 3, next: 3, dist: 2, notSame: 2, notNext: 1, either: 2, left: 1, notAt: 1 };
  const byType = new Map<ClueType, Clue[]>();
  for (const c of shuffle(candidates, rand)) byType.set(c.type, [...(byType.get(c.type) ?? []), c]);
  const bag: ClueType[] = [...byType.keys()].flatMap((type) => Array<ClueType>(weight[type]).fill(type));
  const clues: Clue[] = [];
  let directs = 0;
  let unique = false;
  for (let guard = 0; guard < 4000 && !unique; guard++) {
    const type = bag[Math.floor(rand() * bag.length)];
    const c = byType.get(type)!.pop();
    if (!c) continue;
    if (c.type === 'at' && directs >= t.direct) continue;
    clues.push(c);
    if (c.type === 'at') directs++;
    unique = clues.length >= n && countSolutions(board, clues) === 1;
  }
  if (!unique) return buildLevel(categoryId, facts, id, attempt + 1);
  for (let i = clues.length - 1; i >= 0; i--) {
    const rest = clues.filter((_, j) => j !== i);
    if (countSolutions(board, rest) === 1) clues.splice(i, 1);
  }

  // Knowledge clues are a shortcut: the level is already solvable without them.
  const entityRow = t.rows.indexOf('entity');
  if (n > 2) {
    const v = Math.floor(rand() * n);
    const target: Ref = [entityRow, v];
    const who: Ref = [0, solution[0].findIndex((m) => m === mask(target))];
    const hints = chosen[v].triviaHints;
    const fact = hints[Math.floor(rand() * hints.length)];
    const hint = inline(fact);
    if (who[1] >= 0) {
      clues.push({ type: 'same', refs: [who, target], know: true, text: `**${label(who)}** ${entity.know.replace('{x}', hint)}.` });
    }
  }

  // One extra true clue, bought from the "Revelar" card.
  if (n > 2) {
    const used = new Set(clues.map((c) => c.text));
    const extra = shuffle(candidates.filter((c) => (c.type === 'same' || c.type === 'next') && !used.has(c.text)), rand)[0];
    if (extra) clues.push({ ...extra, hidden: true });
  }

  const locks = [];
  const used = new Set<string>();
  while (locks.length < t.locks) {
    const row = Math.floor(rand() * rows.length);
    const col = Math.floor(rand() * n);
    if (used.has(`${row}:${col}`) || solution[row].filter((m) => m & (1 << col)).length !== 1) continue;
    used.add(`${row}:${col}`);
    locks.push({ row, col, after: 2 + Math.floor(rand() * 3) });
  }

  return { id, cols: n, rows, solution, clues: shuffle(clues, rand), locks };
}
