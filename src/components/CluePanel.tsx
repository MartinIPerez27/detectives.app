import { BookOpen, Check } from 'lucide-react';
import type { Clue } from '../types';

const rich = (text: string) => text.split('**').map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part));

export default function CluePanel({ clues, solved, marked }: { clues: Clue[]; solved: boolean[]; marked: number | null }) {
  // Pending clues first, resolved ones sink to the bottom.
  const order = clues.map((_, i) => i).sort((a, b) => Number(solved[a]) - Number(solved[b]));
  return (
    <section aria-label="Pistas" className="rounded-t-2xl bg-paper px-4 pb-2">
      <div className="flex items-baseline justify-between pt-2.5">
        <h2 className="font-hand text-lg">Pistas</h2>
        <span className="text-xs text-mute">{solved.filter(Boolean).length} de {clues.length}</span>
      </div>
      <ul>
        {order.map((i) => (
          <li key={i} className={`flex min-h-11 items-center gap-2.5 border-b border-line py-2 last:border-0 ${marked === i ? 'bg-accent/15' : ''}`}>
            <span className="grid w-4 shrink-0 place-items-center">
              {solved[i] ? <Check size={16} strokeWidth={3} className="text-ok" aria-label="Resuelta" /> : <span className="h-[7px] w-[7px] rounded-full bg-accent" />}
            </span>
            <span className={`text-sm leading-snug ${solved[i] ? 'text-mute line-through' : ''}`}>
              {rich(clues[i].text)}
              {clues[i].know && (
                <span className="ml-1.5 inline-flex items-center gap-1 text-xs text-accent"><BookOpen size={12} aria-hidden="true" />Saber del tema</span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
