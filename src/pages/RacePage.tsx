import { useCallback, useEffect, useState } from 'react';
import Art from '../components/Art';
import CellPickerModal from '../components/CellPickerModal';
import CluePanel from '../components/CluePanel';
import Header, { Back, Coins } from '../components/Header';
import Modal from '../components/Modal';
import PuzzleGrid from '../components/PuzzleGrid';
import { play } from '../components/SoundManager';
import { share } from '../components/share';
import { primary, secondary } from '../components/ui';
import { loadLevel } from '../engine/levelLoader';
import { RACE_COINS, RACE_PENALTY, RACE_SECONDS, raceBonus, raceCase } from '../engine/race';
import { finishRace, newProgress, useSave } from '../store/gameStore';
import type { Category, Level } from '../types';

export default function RacePage() {
  // A new run is a fresh mount, so nothing from the previous one can linger.
  const [run, setRun] = useState(0);
  return run ? <Run key={run} again={() => setRun(run + 1)} /> : <Start onStart={() => setRun(1)} />;
}

function Start({ onStart }: { onStart: () => void }) {
  const { raceBest } = useSave();
  return (
    <main className="mx-auto max-w-2xl pb-6">
      <Header title="Contrarreloj" back="#/" />
      <div className="mx-3 flex flex-col gap-3 rounded-2xl bg-cream p-4 text-ink">
        <p className="font-semibold">Tenés <b>{RACE_SECONDS} segundos</b> y casos chicos uno atrás del otro. Cada caso resuelto suma tiempo y cada error resta {RACE_PENALTY} segundos. Si salís, se pierde la partida.</p>
        <p className="text-center text-lg font-extrabold">Tu récord: {raceBest} {raceBest === 1 ? 'caso' : 'casos'}</p>
        <button type="button" onClick={onStart} className={primary}>Empezar</button>
      </div>
    </main>
  );
}

interface Board { level: Level; category: Category; placed: string[] }

function Run({ again }: { again: () => void }) {
  const [solved, setSolved] = useState(0);
  const [left, setLeft] = useState(RACE_SECONDS);
  const [board, setBoard] = useState<Board | null>(null);
  const [picker, setPicker] = useState<{ row: number; col: number; anchor: DOMRect } | null>(null);
  const [message, setMessage] = useState('');
  const [result, setResult] = useState<ReturnType<typeof finishRace> | null>(null);
  const [failed, setFailed] = useState(false);
  const over = left <= 0;

  useEffect(() => {
    let live = true;
    const { category, id } = raceCase(solved);
    loadLevel(category.id, id).then((level) => live && setBoard({ level, category, placed: [] }), () => live && setFailed(true));
    return () => { live = false; };
  }, [solved]);

  // The clock stands still while a case is being built or the app is in the background.
  const running = !!board && !over;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') setLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (!over || result) return;
    setPicker(null);
    setResult(finishRace(solved));
    play('win');
  }, [over, result, solved]);

  const closePicker = useCallback(() => setPicker(null), []);

  function pick(index: number) {
    const { row, col } = picker!;
    const { level, placed } = board!;
    setPicker(null);
    if (!(level.solution[row][index] & (1 << col))) {
      play('bad');
      setMessage(`No es esa: -${RACE_PENALTY} segundos.`);
      return setLeft((s) => Math.max(0, s - RACE_PENALTY));
    }
    const next = [...placed, `${row}:${index}`];
    if (next.length < level.rows.reduce((sum, r) => sum + r.values.length, 0)) {
      play('ok');
      setMessage('');
      return setBoard({ ...board!, placed: next });
    }
    play('win');
    setMessage(`¡Resuelto! +${raceBonus(level.cols)} segundos.`);
    setLeft((s) => s + raceBonus(level.cols));
    setBoard(null);
    setSolved(solved + 1);
  }

  const level = board?.level;
  const progress = { ...newProgress(), placed: board?.placed ?? [] };
  const placed = new Set(progress.placed);
  const done = level?.clues.map((c) => c.refs.every(([r, v]) => placed.has(`${r}:${v}`))) ?? [];
  const row = picker && level?.rows[picker.row];
  const used = new Set(row ? row.values.filter((_, v) => placed.has(`${picker!.row}:${v}`)).map((v) => v.id) : []);

  return (
    <div className="mx-auto flex h-dvh max-w-2xl flex-col overflow-hidden lg:max-w-6xl">
      <header className="flex items-center justify-between gap-2 px-2 pt-1.5 pb-0.5">
        <div className="flex w-24"><Back href="#/" /></div>
        <div className="text-center leading-none">
          <h1 className={`text-3xl font-extrabold tabular-nums ${left <= 10 ? 'text-[#ff9b9b]' : ''}`} aria-label={`Quedan ${left} segundos`}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</h1>
          <span className="text-xs font-bold whitespace-nowrap">Resueltos: {solved}{board && ` · ${board.category.name}`}</span>
        </div>
        <div className="flex w-24 justify-end"><Coins /></div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col landscape:md:flex-row">
        <div className="shrink-0 px-2 landscape:md:flex-1 landscape:md:self-center landscape:md:overflow-y-auto">
          {level && <PuzzleGrid level={level} progress={progress} highlight={null} onCell={(r, c, el) => { if (!over) setPicker({ row: r, col: c, anchor: el.getBoundingClientRect() }); }} />}
        </div>
        <div className="flex min-h-0 flex-1 flex-col landscape:md:w-[420px] landscape:md:flex-none">
          <p role="status" className="h-6 shrink-0 text-center text-sm font-extrabold text-folder">{message}</p>
          <div className="min-h-0 flex-1 overflow-y-auto rounded-t-[20px] border-t-4 border-[#a8745a] bg-drawer pb-[env(safe-area-inset-bottom)]">
            {level
              ? <CluePanel key={solved} level={level} solved={done} marked={null} revealed canPay={false} onReveal={() => {}} />
              : <p className="p-4 text-center font-bold">{failed ? 'No se pudo abrir el caso. Volvé a intentar.' : 'Abriendo expediente…'}</p>}
          </div>
        </div>
      </div>

      {picker && row && <CellPickerModal row={row} anchor={picker.anchor} used={used} notesMode={false} crossed={[]} onPick={pick} onClose={closePicker} />}

      {result && (
        <Modal title="Se acabó el tiempo" onClose={() => (location.hash = '#/')}>
          <p className="text-center text-xl font-extrabold">{solved} {solved === 1 ? 'caso resuelto' : 'casos resueltos'}</p>
          <p className="mb-2 text-center font-bold">{result.record ? '¡Récord nuevo!' : `Tu récord: ${result.best}`}</p>
          <p className="flex items-center justify-between py-2 text-lg font-extrabold"><span>Monedas ganadas</span><span className="flex items-center gap-1"><Art name="coin" size={20} />+{solved * RACE_COINS}</span></p>
          <div className="flex flex-col gap-3">
            <button type="button" onClick={again} className={primary}>Jugar de nuevo</button>
            <button type="button" onClick={() => share(`Detectives, contrarreloj: ${solved} ${solved === 1 ? 'caso resuelto' : 'casos resueltos'}.`)} className={secondary}>Compartir resultado</button>
            <a href="#/" className="grid min-h-11 place-items-center font-bold">Salir</a>
          </div>
        </Modal>
      )}
    </div>
  );
}
