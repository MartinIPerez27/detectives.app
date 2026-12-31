import { useEffect, useState, type ReactNode } from 'react';
import Header from '../components/Header';
import { play } from '../components/SoundManager';
import { primary, secondary } from '../components/ui';
import groups from '../../data/juegos/intruso.json';
import moments from '../../data/juegos/linea.json';
import { SUSPECT_COINS, SUSPECT_POOLS, intruderRound, suspectRound, timelineRound, yearLabel, type Moment, type Suspect } from '../engine/games';
import { loadFacts } from '../engine/levelLoader';
import { GAMES, type GameId } from '../engine/gameList';
import { finishGame, useSave } from '../store/gameStore';

const INTRUDER_COINS = 8;
const TIMELINE_COINS = 15;

/** Common frame: title, streak, and the "next round" button once the round is over. */
export default function GamePage({ game }: { game: GameId }) {
  const [round, setRound] = useState(0);
  const [outcome, setOutcome] = useState<{ won: boolean; coins: number; text: string } | null>(null);
  const streak = useSave().games[game]?.streak ?? 0;
  const info = GAMES.find((g) => g.id === game)!;

  function end(won: boolean, coins: number, text: string) {
    finishGame(game, won ? coins : 0);
    setOutcome({ won, coins: won ? coins : 0, text });
    play(won ? 'win' : 'bad');
  }
  const Round = { sospechoso: SuspectGame, linea: TimelineGame, intruso: IntruderGame }[game];

  return (
    <main className="mx-auto max-w-2xl pb-6">
      <Header title={info.name} back="#/" />
      <p className="px-3 pb-2 text-sm font-bold">{info.how} Racha: {streak}.</p>
      <Round key={round} over={!!outcome} end={end} />
      {outcome && (
        <div role="status" className="mx-3 mt-3 rounded-2xl bg-cream p-4 text-center text-ink">
          <p className="text-xl font-extrabold">{outcome.won ? `¡Bien! +${outcome.coins} monedas` : 'Esta vez no'}</p>
          <p className="my-2 font-semibold whitespace-pre-line">{outcome.text}</p>
          <button type="button" onClick={() => { setOutcome(null); setRound(round + 1); }} className={primary}>Otra ronda</button>
        </div>
      )}
    </main>
  );
}

interface RoundProps { over: boolean; end: (won: boolean, coins: number, text: string) => void }

const Card = ({ children }: { children: ReactNode }) => <p className="rounded-xl border-2 border-card-edge bg-card px-3 py-2 text-center text-lg leading-snug font-semibold text-ink">{children}</p>;

function SuspectGame({ over, end }: RoundProps) {
  const [suspect, setSuspect] = useState<Suspect | null>(null);
  const [shown, setShown] = useState(1);
  const [wrong, setWrong] = useState<string[]>([]);
  useEffect(() => {
    let live = true;
    const pool = SUSPECT_POOLS[Math.floor(Math.random() * SUSPECT_POOLS.length)];
    loadFacts(pool.category).then((facts) => live && setSuspect(suspectRound(pool.who, facts.filter((f) => !pool.kind || f.kind === pool.kind))));
    return () => { live = false; };
  }, []);
  if (!suspect) return <p className="p-4 text-center font-bold">Abriendo expediente…</p>;

  function accuse(name: string) {
    if (name === suspect!.answer) return end(true, SUSPECT_COINS[shown - 1], `Era ${name}.`);
    setWrong([...wrong, name]);
    if (shown === suspect!.clues.length) return end(false, 0, `Era ${suspect!.answer}.`);
    play('bad');
    setShown(shown + 1);
  }

  return (
    <div className="flex flex-col gap-2 px-3">
      {suspect.clues.slice(0, shown).map((c) => <Card key={c}>{c}</Card>)}
      {!over && shown < suspect.clues.length && <button type="button" onClick={() => setShown(shown + 1)} className={secondary}>Abrir otra pista</button>}
      <div className="grid grid-cols-2 gap-2">
        {suspect.options.map((name) => (
          <button key={name} type="button" disabled={over || wrong.includes(name)} onClick={() => accuse(name)}
            className={`min-h-14 rounded-2xl px-2 leading-tight font-extrabold text-ink shadow-[0_3px_0_rgba(0,0,0,.3)] disabled:opacity-45 ${over && name === suspect.answer ? 'bg-go !opacity-100' : 'bg-folder'}`}>
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}

function TimelineGame({ over, end }: RoundProps) {
  const [cards] = useState(() => timelineRound(moments as Moment[]));
  const [placed, setPlaced] = useState<Moment[]>([]);
  const [lives, setLives] = useState(3);
  const ordered = [...cards].sort((a, b) => a.year - b.year);
  const solution = () => ordered.map((m) => `${yearLabel(m.year)}: ${m.text}`).join('\n');

  function choose(m: Moment) {
    if (m !== ordered[placed.length]) {
      setLives(lives - 1);
      if (lives === 1) return end(false, 0, solution());
      return play('bad');
    }
    setPlaced([...placed, m]);
    if (placed.length + 1 === cards.length) return end(true, TIMELINE_COINS, 'Todo en orden.');
    play('ok');
  }

  return (
    <div className="flex flex-col gap-2 px-3">
      <p className="text-center font-extrabold" aria-label={`${lives} intentos`}>Intentos: {'●'.repeat(lives)}{'○'.repeat(3 - lives)}</p>
      <ol className="flex flex-col gap-2">
        {placed.map((m) => <li key={m.text} className="flex gap-3 rounded-xl bg-go px-3 py-2 font-semibold text-ink"><b className="shrink-0 tabular-nums">{yearLabel(m.year)}</b>{m.text}</li>)}
      </ol>
      {cards.filter((m) => !placed.includes(m)).map((m) => (
        <button key={m.text} type="button" disabled={over} onClick={() => choose(m)} className="min-h-12 rounded-xl bg-folder px-3 py-2 font-extrabold text-ink shadow-[0_3px_0_rgba(0,0,0,.3)] disabled:opacity-60">{m.text}</button>
      ))}
    </div>
  );
}

function IntruderGame({ over, end }: RoundProps) {
  const [round] = useState(() => intruderRound(groups));
  const [chosen, setChosen] = useState('');
  return (
    <div className="grid grid-cols-2 gap-3 px-3">
      {round.options.map((name) => (
        <button key={name} type="button" disabled={over} onClick={() => { setChosen(name); end(name === round.answer, INTRUDER_COINS, round.explain); }}
          className={`min-h-28 rounded-2xl px-2 text-xl leading-tight font-extrabold text-ink shadow-[0_4px_0_rgba(0,0,0,.3)] ${over && name === round.answer ? 'bg-go' : over && name === chosen ? 'bg-[#ff9b9b]' : 'bg-folder'}`}>
          {name}
        </button>
      ))}
    </div>
  );
}
