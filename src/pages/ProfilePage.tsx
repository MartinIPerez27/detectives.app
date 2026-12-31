import { asset } from '../components/Art';
import Header from '../components/Header';
import { CATEGORIES } from '../engine/categories';
import { CULPRIT } from '../engine/culprit';
import { dailyStreak, today } from '../engine/daily';
import { GAMES } from '../engine/gameList';
import { BLOCKS, LEVELS, blockOf } from '../engine/economy';
import { PEOPLE } from '../engine/generator';
import { update, useSave } from '../store/gameStore';

const duration = (s: number) => (s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min` : `${Math.floor(s / 60)} min ${s % 60} s`);

export default function ProfilePage() {
  const save = useSave();
  const solved = Object.values(save.done).flatMap((levels) => Object.entries(levels));
  const seconds = solved.reduce((sum, [, r]) => sum + r.seconds, 0);
  const numbers: [string, string | number][] = [
    ['Casos resueltos', solved.length],
    ['Sin errores', solved.filter(([, r]) => r.perfect).length],
    ['Racha actual', save.streak],
    ['Mejor racha', save.bestStreak],
    ['Tiempo resolviendo', duration(seconds)],
    ['Promedio por caso', duration(solved.length ? Math.round(seconds / solved.length) : 0)],
    ['Récord contrarreloj', save.raceBest],
    ...GAMES.map((g): [string, number] => [`Mejor racha: ${g.name}`, save.games[g.id]?.best ?? 0]),
    ['Casos del día', Object.keys(save.daily).length],
    ['Días seguidos', dailyStreak(Object.keys(save.daily), today())],
  ];
  const played = [...CATEGORIES, CULPRIT].map((c) => [c, Object.keys(save.done[c.id] ?? {}).length] as const).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
  const card = 'mx-3 mb-3 rounded-2xl bg-cream p-4 text-ink';
  const line = 'flex justify-between gap-3 border-b-2 border-card py-1.5 font-semibold last:border-0';

  return (
    <main className="mx-auto max-w-2xl pb-6">
      <Header title="Tu detective" back="#/" />
      <section className={card}>
        <h2 className="mb-2 text-lg font-extrabold">Elegí quién sos</h2>
        <div className="grid grid-cols-4 gap-2">
          {PEOPLE.map(([id, name]) => (
            <button key={id} type="button" aria-pressed={save.avatar === id} onClick={() => update({ avatar: id })} className={`flex flex-col items-center rounded-2xl border-4 p-1 text-sm font-extrabold ${save.avatar === id ? 'border-go bg-card' : 'border-transparent'}`}>
              <img src={asset(`people/${id}.svg`)} alt="" className="aspect-square w-full" />
              {name}
            </button>
          ))}
        </div>
      </section>
      <section className={card}>
        <h2 className="mb-1 text-lg font-extrabold">Estadísticas</h2>
        {numbers.map(([label, value]) => <p key={label} className={line}><span>{label}</span><span>{value}</span></p>)}
      </section>
      <section className={card}>
        <h2 className="mb-1 text-lg font-extrabold">Por dificultad</h2>
        {BLOCKS.map((b) => <p key={b.name} className={line}><span>{b.name}</span><span>{solved.filter(([id]) => blockOf(Number(id)) === b).length}</span></p>)}
      </section>
      {played.length > 0 && (
        <section className={card}>
          <h2 className="mb-1 text-lg font-extrabold">Por categoría</h2>
          {played.map(([c, n]) => <p key={c.id} className={line}><span>{c.name}</span><span>{n}/{LEVELS}</span></p>)}
        </section>
      )}
    </main>
  );
}
