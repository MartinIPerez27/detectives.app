import { useState } from 'react';
import Art from '../components/Art';
import Header from '../components/Header';
import { chip } from '../components/ui';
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
  const best = times.length ? Math.min(...times) : 0;

  return (
    <main className="mx-auto max-w-2xl pb-6">
      <Header title={category.name} back="#/" />
      <p className="px-3 text-sm font-bold">
        {Object.keys(done).length}/200 resueltos, {Object.values(done).filter((d) => d.perfect).length} sin errores
        {times.length > 0 && `, mejor tiempo ${Math.floor(best / 60)} min ${best % 60} s`}
      </p>
      <div className="flex gap-2 overflow-x-auto px-3 py-3">
        {BLOCKS.map((b) => (
          <button key={b.name} type="button" aria-pressed={b.name === block} onClick={() => setBlock(b.name)} className={chip(b.name === block)}>{b.name}</button>
        ))}
      </div>
      <ul className="grid grid-cols-5 gap-2.5 px-3">
        {Array.from({ length: to - from + 1 }, (_, i) => from + i).map((id) => {
          const result = done[id];
          const open = !!result || id <= next;
          const cls = `relative flex aspect-square items-center justify-center rounded-2xl text-lg font-extrabold shadow-[0_4px_0_rgba(0,0,0,.35)] ${result ? 'bg-go text-ink' : id === next ? 'bg-folder text-ink ring-4 ring-red' : open ? 'bg-folder text-ink' : 'bg-slot'}`;
          return (
            <li key={id}>
              {open ? (
                <a href={`#/jugar/${category.id}/${id}`} className={cls} aria-label={`Caso ${id}${result?.perfect ? ', sin errores' : result ? ', resuelto' : ''}`}>
                  {id}
                  {result?.perfect && <Art name="star" size={18} className="absolute -top-1 -right-1" />}
                </a>
              ) : (
                <span className={cls}><Art name="lock" size={22} /><span className="sr-only">Caso {id} bloqueado</span></span>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
