import { Flame, FolderOpen, Settings } from 'lucide-react';
import { useState } from 'react';
import Header from '../components/Header';
import { ICONS } from '../components/icons';
import { CATEGORIES } from '../engine/categories';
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
        <a href="#/ajustes" aria-label="Ajustes" className="mr-2 grid h-11 w-11 place-items-center"><Settings size={22} /></a>
      </Header>
      <div className="mx-3 rounded-2xl bg-paper p-4">
        <div className="flex justify-between text-sm text-mute">
          <span className="flex items-center gap-1.5"><Flame size={15} aria-hidden="true" />Racha actual: {save.streak}</span>
          <span>{total} de {CATEGORIES.length * 200} casos</span>
        </div>
        {last && (
          <a href={`#/jugar/${last.id}/${lastLevel}`} className="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-ink font-bold text-bg">
            <FolderOpen size={18} aria-hidden="true" />Continuar caso #{lastLevel}, {last.name}
          </a>
        )}
      </div>
      <div className="flex gap-2 overflow-x-auto px-3 py-3">
        {groups.map((g) => (
          <button key={g} type="button" aria-pressed={g === group} onClick={() => setGroup(g)} className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-bold ${g === group ? 'bg-ink text-bg' : 'bg-paper text-mute'}`}>{g}</button>
        ))}
      </div>
      <ul className="mx-3 overflow-hidden rounded-2xl bg-paper">
        {CATEGORIES.filter((c) => group === 'Todas' || c.group === group).map((c) => {
          const Icon = ICONS[c.icon];
          return (
            <li key={c.id} className="border-b border-line last:border-0">
              <a href={`#/c/${c.id}`} className="flex items-center gap-4 px-4 py-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2" style={{ borderColor: c.color, color: c.color }}><Icon size={22} aria-hidden="true" /></span>
                <span className="flex-1">
                  <span className="block font-bold">{c.name}</span>
                  <span className="mt-1.5 block h-1 rounded-full bg-line"><span className="block h-1 rounded-full" style={{ width: `${solved(c.id) / 2}%`, background: c.color }} /></span>
                </span>
                <span className="text-xs text-mute">{solved(c.id)}/200</span>
              </a>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
