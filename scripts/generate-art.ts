// Writes the illustrations the app ships: npm run generate:art
// Characters: Open Peeps by Pablo Stanley (CC0). Objects: Fluent Emoji by Microsoft (MIT).
import { GAMES } from '../src/engine/gameList';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createAvatar } from '@dicebear/core';
import { openPeeps } from '@dicebear/collection';
import * as icons from 'simple-icons';
import { CATEGORIES } from '../src/engine/categories';
import type { Fact } from '../src/types';

// head, face, hair colour, skin, clothing, extra
const PEOPLE = {
  lucia: ['long', 'smile', 'e07a3f', 'ffdbb4', '9ee2c8'],
  nacho: ['short1', 'smileBig', '3b2618', 'd08b5b', 'ff9d8f', 'moustache'],
  tomas: ['pomp', 'cute', 'f2b63c', 'ffdbb4', '9cc4ff', 'glasses'],
  caro: ['bun', 'smile', '2c1b18', 'ae5d29', 'ffd37a'],
  abril: ['bangs', 'cute', '7b4bc4', 'edb98a', 'f5a9cf'],
  beto: ['hatBeanie', 'calm', '8a8f99', 'd08b5b', 'b9e58a'],
  mora: ['bantuKnots', 'smileBig', '2c1b18', '694d3d', 'ffd37a'],
  juli: ['medium1', 'smile', 'a4362b', 'ffdbb4', '9cc4ff', 'glasses'],
} as const;

const ITEMS: Record<string, string> = {
  plane: 'airplane', ship: 'ship', 'train-front': 'locomotive', car: 'automobile', bike: 'bicycle', bus: 'bus',
  camera: 'camera', banknote: 'dollar-banknote', 'credit-card': 'credit-card', smartphone: 'mobile-phone', gift: 'wrapped-gift',
  mate: 'mate', 'hot-beverage': 'hot-beverage', 'teacup-without-handle': 'teacup-without-handle', 'beverage-box': 'beverage-box', 'cup-with-straw': 'cup-with-straw', 'glass-of-milk': 'glass-of-milk',
  umbrella: 'umbrella', backpack: 'backpack', glasses: 'glasses', 'billed-cap': 'billed-cap', scarf: 'scarf', watch: 'watch',
  'dog-face': 'dog-face', 'cat-face': 'cat-face', parrot: 'parrot', 'tropical-fish': 'tropical-fish', 'rabbit-face': 'rabbit-face', turtle: 'turtle',
  coins: 'coin', book: 'blue-book', scroll: 'scroll', map: 'world-map', mic: 'studio-microphone', 'notebook-pen': 'notebook-with-decorative-cover',
  globe: 'globe-showing-americas', temple: 'classical-building', bags: 'shopping-bags',
  heart: 'red-heart', 'heart-empty': 'white-heart', coin: 'coin', bulb: 'light-bulb', sponge: 'sponge', pencil: 'pencil',
  lock: 'locked', question: 'red-question-mark', back: 'left-arrow', gear: 'gear', fire: 'fire', star: 'star',
  folder: 'open-file-folder', unknown: 'bust-in-silhouette',
};

mkdirSync('public/assets/people', { recursive: true });
mkdirSync('public/assets/items', { recursive: true });

for (const [id, [head, face, hair, skin, clothes, extra]] of Object.entries(PEOPLE)) {
  const svg = createAvatar(openPeeps, {
    seed: id, head: [head], face: [face], headContrastColor: [hair], skinColor: [skin], clothingColor: [clothes], maskProbability: 0,
    accessoriesProbability: extra === 'glasses' ? 100 : 0, accessories: ['glasses'],
    facialHairProbability: extra === 'moustache' ? 100 : 0, facialHair: ['moustache1'],
  }).toString();
  writeFileSync(`public/assets/people/${id}.svg`, svg);
}

const set = JSON.parse(readFileSync('node_modules/@iconify-json/fluent-emoji-flat/icons.json', 'utf8'));
mkdirSync('public/assets/flags', { recursive: true });
mkdirSync('public/assets/marcas', { recursive: true });
// Category tiles and fact pictures use the set's own names.
ITEMS.detective ??= 'detective';
ITEMS.calendar ??= 'calendar';
ITEMS.stopwatch ??= 'stopwatch';
for (const g of GAMES) ITEMS[g.icon] ??= g.icon;
for (const c of CATEGORIES) {
  ITEMS[c.icon] ??= c.icon;
  for (const f of JSON.parse(readFileSync(`data/facts/${c.id}.json`, 'utf8')) as Fact[]) {
    if (f.visual.type === 'icon') ITEMS[f.visual.value] ??= f.visual.value;
    if (f.visual.type === 'flag') writeFileSync(`public/assets/flags/${f.visual.value}.svg`, readFileSync(`node_modules/flag-icons/flags/4x3/${f.visual.value}.svg`));
    if (f.visual.type === 'simple-icon') {
      const slug = f.visual.value;
      const logo = Object.values(icons).find((i) => i.slug === slug);
      if (!logo) throw new Error(`simple-icons has no "${slug}"`);
      writeFileSync(`public/assets/marcas/${slug}.svg`, logo.svg.replace('<svg ', `<svg fill="#${logo.hex}" `));
    }
  }
}
for (const [key, name] of Object.entries(ITEMS)) {
  const icon = set.icons[name];
  if (!icon) throw new Error(`fluent-emoji-flat has no "${name}"`);
  writeFileSync(`public/assets/items/${key}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${set.width ?? 32} ${set.height ?? 32}">${icon.body}</svg>`);
}
// Fluent has no QR code.
const cells = ['0,0', '1,0', '0,1', '3,0', '4,0', '4,1', '0,3', '0,4', '1,4', '2,2', '3,3', '4,4', '2,0', '4,2'];
writeFileSync('public/assets/items/qr-code.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 7 7"><rect x="-1" y="-1" width="7" height="7" rx="1" fill="#fff"/>${cells.map((c) => `<rect x="${c[0]}" y="${c[2]}" width="1" height="1" fill="#2a2440"/>`).join('')}</svg>`);
