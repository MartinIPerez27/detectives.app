import { Eraser, Heart, Lightbulb, Pencil, Store } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import CellPickerModal from '../components/CellPickerModal';
import CluePanel from '../components/CluePanel';
import Header from '../components/Header';
import Modal from '../components/Modal';
import PuzzleGrid from '../components/PuzzleGrid';
import ShopModal, { type ShopItem } from '../components/ShopModal';
import { play } from '../components/SoundManager';
import { PRICES, blockOf } from '../engine/economy';
import { loadLevels } from '../engine/levelLoader';
import { colsOf } from '../engine/solver';
import { finishCase, maxLives, newProgress, saveProgress, spend, useSave, getSave, type Progress } from '../store/gameStore';
import type { Category, Level } from '../types';

const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export default function PlayPage({ category, id }: { category: Category; id: number }) {
  const [level, setLevel] = useState<Level | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    loadLevels(category.id).then((all) => (all[id - 1] ? setLevel(all[id - 1]) : setError(true))).catch(() => setError(true));
  }, [category.id, id]);

  if (error || !level)
    return (
      <main>
        <Header title={`Caso #${id}`} back={`#/c/${category.id}`} />
        <p className="p-4 text-mute">{error ? 'No se pudo cargar el caso. Conectate una vez para bajarlo y volvé a intentar.' : 'Abriendo expediente…'}</p>
      </main>
    );
  return <Board category={category} level={level} />;
}

function Board({ category, level }: { category: Category; level: Level }) {
  const key = `${category.id}:${level.id}`;
  const save = useSave();
  const [progress, setProgress] = useState<Progress>(() => getSave().current[key] ?? newProgress());
  const [picker, setPicker] = useState<{ row: number; col: number; anchor: DOMRect } | null>(null);
  const [mode, setMode] = useState<'play' | 'notes' | 'erase'>('play');
  const [shop, setShop] = useState(false);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [marked, setMarked] = useState<number | null>(null);
  const [result, setResult] = useState<ReturnType<typeof finishCase> | null>(null);
  const [message, setMessage] = useState('');

  const closePicker = useCallback(() => setPicker(null), []);
  const total = level.rows.reduce((sum, r) => sum + r.values.length, 0);
  const placed = new Set(progress.placed);
  const lost = progress.lives <= 0 && !result;
  const solved = level.clues.map((c) => c.refs.every(([r, v]) => placed.has(`${r}:${v}`)));

  useEffect(() => {
    if (result || lost) return;
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') setProgress((p) => ({ ...p, seconds: p.seconds + 1 }));
    }, 1000);
    return () => clearInterval(timer);
  }, [result, lost]);

  useEffect(() => {
    if (!result && (progress.placed.length || progress.errors || Object.keys(progress.notes).length)) saveProgress(key, progress);
  }, [progress, result, key]);

  function place(row: number, value: number) {
    const next = { ...progress, placed: [...progress.placed, `${row}:${value}`] };
    setProgress(next);
    setMarked(null);
    setHighlight(null);
    if (next.placed.length === total) {
      setResult(finishCase(category.id, level.id, next));
      play('win');
    } else play('ok');
  }

  function pick(index: number) {
    const { row, col } = picker!;
    const valueId = level.rows[row].values[index].id;
    if (mode === 'notes') {
      const cell = `${row}:${col}`;
      const old = progress.notes[cell] ?? [];
      setProgress({ ...progress, notes: { ...progress.notes, [cell]: old.includes(valueId) ? old.filter((x) => x !== valueId) : [...old, valueId] } });
      return;
    }
    setPicker(null);
    if (level.solution[row][index] & (1 << col)) return place(row, index);
    play('bad');
    setMessage('No es esa. Perdiste una vida.');
    setProgress({ ...progress, lives: progress.lives - 1, errors: progress.errors + 1 });
  }

  const onCell = (row: number, col: number, el: HTMLElement) => {
    if (lost) return;
    setMessage('');
    if (mode === 'erase') {
      const notes = { ...progress.notes };
      delete notes[`${row}:${col}`];
      setProgress({ ...progress, notes });
      return;
    }
    play('tap');
    setPicker({ row, col, anchor: el.getBoundingClientRect() });
  };

  /** First value still missing, preferring the ones a pending clue talks about. */
  function missing(): [number, number] | undefined {
    const free = ([r, v]: [number, number]) => !placed.has(`${r}:${v}`);
    return level.clues.flatMap((c, i) => (solved[i] ? [] : c.refs)).find(free)
      ?? level.rows.flatMap((row, r) => row.values.map((_, v): [number, number] => [r, v])).find(free);
  }

  const addLife = () => setProgress((p) => ({ ...p, lives: p.lives + 1 }));
  const items: ShopItem[] = [
    { label: 'Revelar una celda', price: PRICES.cell, disabled: !!result || lost, buy: () => { const m = missing(); if (m) place(...m); setShop(false); } },
    { label: 'Recargar 1 vida', price: PRICES.life, disabled: !!result || progress.lives >= maxLives(save), buy: () => { addLife(); setShop(false); } },
    {
      label: 'Marcar la pista clave', price: PRICES.clue, disabled: !!result || lost || solved.every(Boolean), buy: () => {
        const i = solved.indexOf(false);
        const [r, v] = level.clues[i].refs.find(([r, v]) => !placed.has(`${r}:${v}`))!;
        setMarked(i);
        setHighlight(`${r}:${colsOf(level.solution[r][v])[0]}`);
        play('hint');
        setShop(false);
      },
    },
  ];

  const revealCell = () => {
    const m = missing();
    if (!m) return;
    if (!spend(PRICES.cell)) return setMessage(`Te faltan monedas: la pista cuesta ${PRICES.cell}.`);
    play('hint');
    place(...m);
  };

  const row = picker && level.rows[picker.row];
  const usedIds = new Set(row ? row.values.filter((_, v) => placed.has(`${picker!.row}:${v}`)).map((v) => v.id) : []);
  const tool = 'flex h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs';

  return (
    <div className="mx-auto flex h-dvh max-w-2xl flex-col lg:max-w-6xl">
      <Header title={`Caso #${level.id}`} subtitle={`${category.name}, ${blockOf(level.id).name}`} back={`#/c/${category.id}`}>
        <div className="flex flex-col items-end">
          <span role="img" aria-label={`${progress.lives} vidas`} className="flex gap-0.5 text-accent">
            {Array.from({ length: Math.max(maxLives(save), progress.lives) }, (_, i) => <Heart key={i} size={15} className={i < progress.lives ? 'fill-current' : ''} />)}
          </span>
          <span className="text-xs text-mute tabular-nums">{clock(progress.seconds)}</span>
        </div>
      </Header>

      <div className="flex min-h-0 flex-1 flex-col landscape:md:flex-row">
        {/* Phone: grid on top, clues scroll below. Wide screens: side by side. */}
        <div className="max-h-[62%] shrink-0 overflow-y-auto px-2 landscape:md:max-h-none landscape:md:flex-1 landscape:md:self-center">
          <PuzzleGrid level={level} progress={progress} highlight={highlight} onCell={onCell} />
          <p role="status" className="min-h-5 text-center text-sm font-bold text-accent">{message}</p>
        </div>
        <div className="flex min-h-0 flex-1 flex-col px-2 landscape:md:w-96 landscape:md:flex-none">
          <div className="min-h-0 flex-1 overflow-y-auto"><CluePanel clues={level.clues} solved={solved} marked={marked} /></div>
          <nav aria-label="Herramientas" className="flex border-t border-line bg-paper pb-[env(safe-area-inset-bottom)]">
            <button type="button" aria-pressed={mode === 'notes'} onClick={() => setMode(mode === 'notes' ? 'play' : 'notes')} className={`${tool} ${mode === 'notes' ? 'bg-accent/15 font-bold' : ''}`}><Pencil size={21} />Notas</button>
            <button type="button" onClick={revealCell} disabled={!!result || lost} className={tool}><Lightbulb size={21} />Pista ({PRICES.cell})</button>
            <button type="button" aria-pressed={mode === 'erase'} onClick={() => setMode(mode === 'erase' ? 'play' : 'erase')} className={`${tool} ${mode === 'erase' ? 'bg-accent/15 font-bold' : ''}`}><Eraser size={21} />Borrar</button>
            <button type="button" onClick={() => setShop(true)} className={tool}><Store size={21} />Tienda</button>
          </nav>
        </div>
      </div>

      {picker && row && (
        <CellPickerModal row={row} anchor={picker.anchor} used={usedIds} notesMode={mode === 'notes'} crossed={progress.notes[`${picker.row}:${picker.col}`] ?? []} onPick={pick} onClose={closePicker} />
      )}
      {shop && <ShopModal items={items} onClose={() => setShop(false)} />}

      {lost && !shop && (
        <Modal title="Caso fallido" onClose={() => {}}>
          <p className="mb-3 text-mute">Te quedaste sin vidas.</p>
          <div className="flex flex-col gap-2">
            <button type="button" disabled={save.coins < PRICES.life} onClick={() => spend(PRICES.life) && addLife()} className="min-h-12 rounded-xl bg-ink font-bold text-bg disabled:opacity-40">Seguir con +1 vida ({PRICES.life} monedas)</button>
            <button type="button" onClick={() => { const p = newProgress(true); setProgress(p); saveProgress(key, p); setMessage(''); }} className="min-h-12 rounded-xl border border-line font-bold">Reiniciar gratis</button>
            <a href={`#/c/${category.id}`} className="grid min-h-11 place-items-center text-mute">Salir</a>
          </div>
        </Modal>
      )}

      {result && (
        <Modal title="Caso resuelto" onClose={() => (location.hash = `#/c/${category.id}`)}>
          <p className="mb-2 text-sm text-mute">En {clock(progress.seconds)}, {progress.errors === 0 ? 'sin errores' : `con ${progress.errors} error(es)`}.</p>
          {result.lines.map(([label, value]) => (
            <p key={label} className="flex justify-between border-b border-line py-1.5 text-sm"><span>{label}</span><span>+{value}</span></p>
          ))}
          <p className="flex justify-between py-2 font-bold"><span>Monedas ganadas</span><span>+{result.total}</span></p>
          <div className="flex flex-col gap-2">
            {level.id < 200 && <a href={`#/jugar/${category.id}/${level.id + 1}`} className="grid min-h-12 place-items-center rounded-xl bg-ink font-bold text-bg">Siguiente caso</a>}
            <a href={`#/c/${category.id}`} className="grid min-h-11 place-items-center rounded-xl border border-line font-bold">Volver a {category.name}</a>
          </div>
        </Modal>
      )}
    </div>
  );
}
