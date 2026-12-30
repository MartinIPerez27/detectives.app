import { useState } from 'react';
import Art from '../components/Art';
import Header from '../components/Header';
import { chip, primary } from '../components/ui';
import { CATEGORIES } from '../engine/categories';
import { LEVELS } from '../engine/economy';
import { useSave } from '../store/gameStore';

export default function HomePage() {
  const save = useSave();
  const [group, setGroup] = useState('Todas');
  const groups = ['Todas', ...new Set(CATEGORIES.map((c) => c.group))];
  const solved = (id: string) => Object.keys(save.done[id] ?? {}).length;
  const total = CATEGORIES.reduce((sum, c) => sum + solved(c.id), 0);
  const [lastCat, lastLevel] = save.last?.split(':') ?? [];
  const last = CATEGORIES.find((c) => c.id === lastCat);

  return (
    <main className="mx-auto max-w-2xl pb-6">
      <Header title="Detectives">
        <a href="#/ajustes" aria-label="Ajustes" className="grid h-11 w-11 place-items-center rounded-full bg-deep"><Art name="gear" size={24} /></a>
      </Header>
      <div className="mx-3 rounded-2xl bg-deep p-3">
        <div className="flex justify-between font-bold">
          <span className="flex items-center gap-1"><Art name="fire" size={18} />Racha actual: {save.streak}</span>
          <span>{total} de {CATEGORIES.length * LEVELS} casos</span>
        </div>
        {last && <a href={`#/jugar/${last.id}/${lastLevel}`} className={`${primary} mt-3`}>Continuar caso #{lastLevel}, {last.name}</a>}
      </div>
      <div className="flex gap-2 overflow-x-auto px-3 py-3">
        {groups.map((g) => (
          <button key={g} type="button" aria-pressed={g === group} onClick={() => setGroup(g)} className={chip(g === group)}>{g}</button>
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-3 px-3 sm:grid-cols-3">
        {CATEGORIES.filter((c) => group === 'Todas' || c.group === group).map((c) => (
          <li key={c.id}>
            <a href={`#/c/${c.id}`} className="flex h-full flex-col">
              <span className="h-3 w-1/2 rounded-t-xl bg-tab" />
              <span className="flex flex-1 flex-col items-center gap-1 rounded-tr-xl rounded-b-2xl border-t-4 border-tab bg-folder p-3 text-ink shadow-[0_4px_0_rgba(0,0,0,.3)]">
                <Art name={c.icon} size={64} />
                <span className="text-center text-lg leading-tight font-extrabold">{c.name}</span>
                <span className="mt-auto h-2.5 w-full overflow-hidden rounded-full bg-deep/25"><span className="block h-full bg-go" style={{ width: `${(solved(c.id) / LEVELS) * 100}%` }} /></span>
                <span className="text-sm font-bold">{solved(c.id)}/{LEVELS}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
