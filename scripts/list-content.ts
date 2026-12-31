// Rewrites CONTENIDO.md from the data, so the listing never goes stale.
import { readFileSync, writeFileSync } from 'node:fs';
import { CATEGORIES } from '../src/engine/categories';
import type { Fact } from '../src/types';

const sections = CATEGORIES.map((c) => {
  const facts: Fact[] = JSON.parse(readFileSync(`data/facts/${c.id}.json`, 'utf8'));
  return `## ${c.name} (${facts.length})\n\n${facts.map((f) => `- **${f.name}**: ${f.triviaHints.join(' / ')}`).join('\n')}\n`;
});
writeFileSync('CONTENIDO.md', `# Contenido actual de cada categoría\n\nGenerado con \`npm run list:content\`. Cada línea es un elemento y sus pistas de conocimiento.\n\n${sections.join('\n')}`);
