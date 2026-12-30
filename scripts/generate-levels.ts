// Deterministic: same data + same seed = same files. Run: npm run generate:levels
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import * as icons from 'simple-icons';
import { CATEGORIES } from '../src/engine/categories';
import { boardOf, countSolutions, holds, colsOf } from '../src/engine/solver';
import type { Clue, ClueType, Fact, Level, Ref, Row, Value } from '../src/types';

export const LEVELS = 200;

interface AttrDef { key: string; label: string; icon: string; verb: string }
interface Spec {
  entity: { label: string; icon: string; verb: string; know: string };
  attrs: AttrDef[];
  flavor: { label: string; icon: string; verb: string; values: [string, string, string][] };
}

const TRAVEL: Spec['flavor'] = { label: 'Viajó en', icon: 'plane', verb: 'viajó en {x}', values: [['plane', 'avión', 'plane'], ['ship', 'barco', 'ship'], ['train', 'tren', 'train-front'], ['car', 'auto', 'car'], ['bike', 'bici', 'bike'], ['bus', 'micro', 'bus']] };
const PAY: Spec['flavor'] = { label: 'Pagó con', icon: 'wallet', verb: 'pagó con {x}', values: [['cash', 'efectivo', 'banknote'], ['card', 'tarjeta', 'credit-card'], ['phone', 'celular', 'smartphone'], ['gift', 'regalo', 'gift'], ['qr', 'QR', 'qr-code'], ['coins', 'monedas', 'coins']] };
const NOTES: Spec['flavor'] = { label: 'Anotó en', icon: 'book-open', verb: 'anotó en {x}', values: [['book', 'un libro', 'book'], ['scroll', 'un pergamino', 'scroll'], ['map', 'un mapa', 'map'], ['photo', 'fotos', 'camera'], ['audio', 'un audio', 'mic'], ['note', 'una libreta', 'notebook-pen']] };

const SPECS: Record<string, Spec> = {
  historia: {
    entity: { label: 'Personaje', icon: '', verb: 'estudió a {x}', know: 'tiene esta ficha: «{x}»' },
    attrs: [
      { key: 'conflicto', label: 'Conflicto', icon: '', verb: 'investigó: {x}' },
      { key: 'pais', label: 'Bando', icon: '', verb: 'revisó el bando: {x}' },
    ],
    flavor: NOTES,
  },
  imperios_antiguos: {
    entity: { label: 'Figura', icon: '', verb: 'excavó la historia de {x}', know: 'tiene esta ficha: «{x}»' },
    attrs: [
      { key: 'civilizacion', label: 'Civilización', icon: '', verb: 'visitó: {x}' },
      { key: 'obra', label: 'Legado', icon: '', verb: 'fotografió: {x}' },
    ],
    flavor: TRAVEL,
  },
  ciencia_espacio: {
    entity: { label: 'Hallazgo', icon: '', verb: 'presentó a {x}', know: 'tiene esta ficha: «{x}»' },
    attrs: [
      { key: 'campo', label: 'Campo', icon: '', verb: 'habló de: {x}' },
      { key: 'pais', label: 'Origen', icon: '', verb: 'consultó el archivo de {x}' },
    ],
    flavor: NOTES,
  },
  superheroes: {
    entity: { label: 'Héroe', icon: '', verb: 'coleccionó a {x}', know: 'tiene esta ficha: «{x}»' },
    attrs: [
      { key: 'poder', label: 'Poder', icon: '', verb: 'buscó: {x}' },
      { key: 'rival', label: 'Rival', icon: '', verb: 'leyó sobre {x}' },
      { key: 'base', label: 'Base', icon: '', verb: 'mapeó: {x}' },
    ],
    flavor: PAY,
  },
  cine_series: {
    entity: { label: 'Título', icon: '', verb: 'vio «{x}»', know: 'tiene esta ficha: «{x}»' },
    attrs: [
      { key: 'director', label: 'Creador', icon: '', verb: 'siguió a {x}' },
      { key: 'genero', label: 'Género', icon: '', verb: 'eligió: {x}' },
      { key: 'decada', label: 'Década', icon: '', verb: 'vio algo de {x}' },
    ],
    flavor: PAY,
  },
  videojuegos: {
    entity: { label: 'Juego', icon: '', verb: 'jugó a {x}', know: 'tiene esta ficha: «{x}»' },
    attrs: [
      { key: 'estudio', label: 'Estudio', icon: '', verb: 'probó algo de {x}' },
      { key: 'genero', label: 'Género', icon: '', verb: 'quería: {x}' },
      { key: 'protagonista', label: 'Protagonista', icon: '', verb: 'controló a {x}' },
    ],
    flavor: PAY,
  },
  musica: {
    entity: { label: 'Artista', icon: '', verb: 'escuchó a {x}', know: 'tiene esta ficha: «{x}»' },
    attrs: [
      { key: 'genero', label: 'Género', icon: '', verb: 'bailó: {x}' },
      { key: 'tema', label: 'Canción', icon: '', verb: 'cantó «{x}»' },
    ],
    flavor: PAY,
  },
  tecnologia: {
    entity: { label: 'Invento', icon: '', verb: 'investigó: {x}', know: 'tiene esta ficha: «{x}»' },
    attrs: [
      { key: 'creador', label: 'Creador', icon: '', verb: 'leyó sobre {x}' },
      { key: 'pais', label: 'Origen', icon: '', verb: 'consultó el archivo de {x}' },
    ],
    flavor: NOTES,
  },
  asesinos_seriales: {
    entity: { label: 'Archivo', icon: '', verb: 'abrió el expediente «{x}»', know: 'tiene esta ficha: «{x}»' },
    attrs: [
      { key: 'nombre', label: 'Identidad', icon: '', verb: 'anotó el nombre: {x}' },
      { key: 'pais', label: 'Lugar', icon: '', verb: 'viajó a {x}' },
    ],
    flavor: NOTES,
  },
  misterios: {
    entity: { label: 'Enigma', icon: '', verb: 'investigó: {x}', know: 'tiene esta ficha: «{x}»' },
    attrs: [
      { key: 'pais', label: 'Lugar', icon: '', verb: 'rastreó {x}' },
      { key: 'tipo', label: 'Tipo', icon: '', verb: 'clasificó: {x}' },
    ],
    flavor: TRAVEL,
  },
  biblia: {
    entity: { label: 'Personaje', icon: '', verb: 'leyó sobre {x}', know: 'tiene esta ficha: «{x}»' },
    attrs: [
      { key: 'libro', label: 'Libro', icon: '', verb: 'abrió {x}' },
      { key: 'hecho', label: 'Hecho', icon: '', verb: 'contó: {x}' },
      { key: 'lugar', label: 'Lugar', icon: '', verb: 'marcó en el mapa: {x}' },
    ],
    flavor: NOTES,
  },
  deportes: {
    entity: { label: 'Deportista', icon: '', verb: 'entrevistó a {x}', know: 'tiene esta ficha: «{x}»' },
    attrs: [
      { key: 'disciplina', label: 'Disciplina', icon: '', verb: 'cubrió {x}' },
      { key: 'apodo', label: 'Apodo', icon: '', verb: 'coreó «{x}»' },
      { key: 'pais', label: 'Origen', icon: '', verb: 'viajó a {x}' },
    ],
    flavor: TRAVEL,
  },
  geografia: {
    entity: { label: 'Destino', icon: 'map-pin', verb: 'fue a {x}', know: 'fue al país {x}' },
    attrs: [
      { key: 'capital', label: 'Capital', icon: 'landmark', verb: 'conoció {x}' },
      { key: 'moneda', label: 'Moneda', icon: 'coins', verb: 'pagó en {x}' },
    ],
    flavor: { label: 'Viajó en', icon: 'plane', verb: 'viajó en {x}', values: [['plane', 'avión', 'plane'], ['ship', 'barco', 'ship'], ['train', 'tren', 'train-front'], ['car', 'auto', 'car'], ['bike', 'bici', 'bike'], ['bus', 'micro', 'bus']] },
  },
  marcas: {
    entity: { label: 'Marca', icon: 'tag', verb: 'eligió {x}', know: 'eligió la marca {x}' },
    attrs: [
      { key: 'rubro', label: 'Rubro', icon: 'store', verb: 'buscaba {x}' },
      { key: 'pais', label: 'Origen', icon: 'map-pin', verb: 'compró algo de {x}' },
    ],
    flavor: { label: 'Pagó con', icon: 'wallet', verb: 'pagó con {x}', values: [['cash', 'efectivo', 'banknote'], ['card', 'tarjeta', 'credit-card'], ['phone', 'celular', 'smartphone'], ['gift', 'regalo', 'gift'], ['qr', 'QR', 'qr-code'], ['coins', 'monedas', 'coins']] },
  },
  mitologia: {
    entity: { label: 'Figura', icon: 'sparkles', verb: 'estudió a {x}', know: 'estudió la figura {x}' },
    attrs: [
      { key: 'simbolo', label: 'Símbolo', icon: 'shield', verb: 'dibujó: {x}' },
      { key: 'dominio', label: 'Dominio', icon: 'sun', verb: 'escribió sobre {x}' },
    ],
    flavor: { label: 'Anotó en', icon: 'book-open', verb: 'anotó en {x}', values: [['book', 'un libro', 'book'], ['scroll', 'un pergamino', 'scroll'], ['map', 'un mapa', 'map'], ['photo', 'fotos', 'camera'], ['audio', 'un audio', 'mic'], ['note', 'una libreta', 'notebook-pen']] },
  },
};

const PEOPLE: [string, string][] = [['lucia', 'Lucía'], ['nacho', 'Nacho'], ['tomas', 'Tomás'], ['caro', 'Caro'], ['abril', 'Abril'], ['beto', 'Beto'], ['mora', 'Mora'], ['juli', 'Juli']];

export function tier(level: number) {
  if (level <= 20) return { cols: 2, rows: ['people', 'entity'], links: 0, splits: 0, locks: 0, direct: 3 };
  if (level <= 55) return { cols: 3, rows: ['people', 'entity', 'attr'], links: 0, splits: 0, locks: 0, direct: 2 };
  if (level <= 105) return { cols: 4, rows: ['people', 'entity', 'flavor'], links: 1, splits: 0, locks: 0, direct: 2 };
  if (level <= 155) return { cols: 5, rows: ['people', 'entity', 'attr', 'flavor'], links: 1, splits: 1, locks: 1, direct: 1 };
  return { cols: 6, rows: ['people', 'entity', 'attr', 'flavor'], links: 2, splits: 2, locks: 2, direct: 1 };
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

export function buildLevel(categoryId: string, facts: Fact[], id: number, attempt = 0): Level {
  const spec = SPECS[categoryId];
  const rand = rng(`${categoryId}:${id}:${attempt}`);
  const t = tier(id);
  const n = t.cols;
  const usable = spec.attrs.filter((a) => new Set(facts.map((f) => f.attrs[a.key])).size >= n);
  const attr = usable[Math.floor(rand() * usable.length)];

  // Entities with pairwise different attribute values, so every label is unambiguous.
  const chosen: Fact[] = [];
  for (const f of shuffle(facts, rand)) {
    if (chosen.every((o) => o.attrs[attr.key] !== f.attrs[attr.key])) chosen.push(f);
    if (chosen.length === n) break;
  }

  const rows: Row[] = [];
  const solution: number[][] = [];
  const verbs: string[] = [];
  const singles = () => shuffle(Array.from({ length: n }, (_, c) => 1 << c), rand);
  for (const key of t.rows) {
    if (key === 'people') {
      const values: Value[] = shuffle(PEOPLE, rand).slice(0, n + t.splits).map(([v, label]) => ({ id: v, label, visual: { type: 'face', value: v } }));
      const masks = singles();
      masks.push(...singles().slice(0, t.splits));
      rows.push({ key, label: 'Quién', icon: 'users', values });
      solution.push(masks);
      verbs.push('es {x}');
    } else if (key === 'entity') {
      rows.push({ key, label: spec.entity.label, icon: spec.entity.icon, values: chosen.map((f) => ({ id: f.id, label: f.name, visual: f.visual })) });
      solution.push(singles());
      verbs.push(spec.entity.verb);
    } else if (key === 'attr') {
      rows.push({ key: attr.key, label: attr.label, icon: attr.icon, values: chosen.map((f) => ({ id: f.id, label: f.attrs[attr.key] })) });
      // Attribute values belong to their entity, so the board never contradicts reality.
      solution.push(solution[t.rows.indexOf('entity')].slice());
      verbs.push(attr.verb);
    } else {
      const picked = shuffle(spec.flavor.values, rand).slice(0, n - t.links);
      const free = singles();
      const masks = picked.map((_, i) => (i < t.links ? free.pop()! | free.pop()! : 0));
      for (let i = t.links; i < picked.length; i++) masks[i] = free.pop()!;
      rows.push({ key: 'flavor', label: spec.flavor.label, icon: spec.flavor.icon, values: picked.map(([v, label, icon]) => ({ id: v, label, visual: { type: 'icon', value: icon } })) });
      solution.push(masks);
      verbs.push(spec.flavor.verb);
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

  // "Who went to Peru saw Lima" tells a player nothing: never pair an entity with its own attribute row.
  const trivial = (x: Ref, y: Ref) => [t.rows[x[0]], t.rows[y[0]]].sort().join() === 'attr,entity';
  const candidates: Clue[] = [];
  const push = (type: ClueType, refs: Ref[], num?: number) => {
    if ((type === 'same' || type === 'notSame' || type === 'either') && refs.slice(1).some((r) => trivial(refs[0], r))) return;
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
    const hint = chosen[v].triviaHints[0];
    if (who[1] >= 0) {
      clues.push({ type: 'same', refs: [who, target], know: true, text: `**${label(who)}** ${spec.entity.know.replace('{x}', hint)}.` });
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

function main() {
  mkdirSync('public/levels', { recursive: true });
  mkdirSync('public/assets/marcas', { recursive: true });
  mkdirSync('public/assets/flags', { recursive: true });
  const index = [];
  for (const category of CATEGORIES) {
    const facts: Fact[] = JSON.parse(readFileSync(`data/facts/${category.id}.json`, 'utf8'));
    for (const f of facts) {
      if (f.visual.type === 'flag') writeFileSync(`public/assets/flags/${f.visual.value}.svg`, readFileSync(`node_modules/flag-icons/flags/4x3/${f.visual.value}.svg`));
      if (f.visual.type === 'simple-icon') {
        const slug = f.visual.value;
        const icon = Object.values(icons).find((i) => i.slug === slug);
        if (!icon) throw new Error(`simple-icons has no "${slug}"`);
        writeFileSync(`public/assets/marcas/${slug}.svg`, icon.svg.replace('<svg ', `<svg fill="#${icon.hex}" `));
      }
    }
    const levels = Array.from({ length: LEVELS }, (_, i) => buildLevel(category.id, facts, i + 1));
    writeFileSync(`public/levels/${category.id}.json`, JSON.stringify(levels));
    index.push({ id: category.id, levels: levels.length });
    console.log(category.id, levels.length);
  }
  writeFileSync('public/levels/index.json', JSON.stringify(index));
}

main();
