import { Lock, Star } from 'lucide-react';
import { useState } from 'react';
import Header from '../components/Header';
import { BLOCKS, blockOf } from '../engine/economy';
import { useSave } from '../store/gameStore';
import type { Category } from '../types';

export default function CategoryPage({ category }: { category: Category }) {
  const save = useSave();
  const done = save.done[category.id] ?? {};
  let next = 1;
  while (done[next]) next++;
  const [block, setBlock] = useState(() => blockOf(next).name);
  const { from, to } = BLOCKS.find((b) => b.name === block)!;
  const times = Object.values(done).map((d) => d.seconds);

  return (
    <main className="mx-auto max-w-2xl pb-6">
      <Header title={category.name} back="#/" />
      <p className="px-3 text-sm text-mute">
        {Object.keys(done).length}/200 resueltos, {Object.values(done).filter((d) => d.perfect).length} sin errores
        {times.length > 0 && `, mejor tiempo ${Math.floor(Math.min(...times) / 60)} min ${Math.min(...times) % 60} s`}
      </p>
      <div className="flex gap-2 overflow-x-auto px-3 py-3">
        {BLOCKS.map((b) => (
          <button key={b.name} type="button" aria-pressed={b.name === block} onClick={() => setBlock(b.name)} className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-bold ${b.name === block ? 'bg-ink text-bg' : 'bg-paper text-mute'}`}>{b.name}</button>
        ))}
      </div>
      <ul className="grid grid-cols-5 gap-2 px-3">
        {Array.from({ length: to - from + 1 }, (_, i) => from + i).map((id) => {
          const result = done[id];
          const open = !!result || id <= next;
          const cls = `relative flex aspect-square items-center justify-center rounded-full border-[1.5px] font-bold ${result ? 'border-ok bg-paper text-ok' : id === next ? 'border-accent bg-accent text-white' : 'border-line text-mute'}`;
          return (
            <li key={id}>
              {open ? (
                <a href={`#/jugar/${category.id}/${id}`} className={cls} aria-label={`Caso ${id}${result?.perfect ? ', sin errores' : result ? ', resuelto' : ''}`}>
                  {id}
                  {result?.perfect && <Star size={12} className="absolute top-0.5 right-0.5 fill-current" aria-hidden="true" />}
                </a>
              ) : (
                <span className={cls}><Lock size={14} aria-hidden="true" /><span className="sr-only">Caso {id} bloqueado</span></span>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
