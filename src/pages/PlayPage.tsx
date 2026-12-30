import { useCallback, useEffect, useMemo, useState } from 'react';
import AccusePanel from '../components/AccusePanel';
import Art from '../components/Art';
import CellPickerModal from '../components/CellPickerModal';
import CluePanel from '../components/CluePanel';
import Header, { Back, Coins } from '../components/Header';
import Modal from '../components/Modal';
import PuzzleGrid from '../components/PuzzleGrid';
import ShopModal, { type ShopItem } from '../components/ShopModal';
import { play } from '../components/SoundManager';
import { primary, secondary } from '../components/ui';
import { CULPRIT, CULPRIT_SEED, mystery } from '../engine/culprit';
import { LEVELS, PRICES, blockOf } from '../engine/economy';
import { loadLevel } from '../engine/levelLoader';
import { colsOf } from '../engine/solver';
import { finishCase, finishDaily, maxLives, newProgress, saveProgress, spend, useSave, getSave, type Progress } from '../store/gameStore';
import type { Category, Level } from '../types';

const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

/** `day` set = this is the daily case. `culprit` = the case ends with an accusation; `category` only lends its data. */
export default function PlayPage({ category, id, day, culprit }: { category: Category; id: number; day?: string; culprit?: boolean }) {
  const [level, setLevel] = useState<Level | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!Number.isInteger(id) || id < 1 || id > LEVELS) return setError(true);
    loadLevel(category.id, id, culprit ? CULPRIT_SEED : 0).then(setLevel).catch(() => setError(true));
  }, [category.id, id, culprit]);

  if (error || !level)
    return (
      <main>
        <Header title={day ? 'Caso del día' : `Caso #${id}`} back={day ? '#/' : `#/c/${culprit ? CULPRIT.id : category.id}`} />
        <p className="p-4 text-mute">{error ? 'No se pudo cargar el caso. Conectate una vez para bajarlo y volvé a intentar.' : 'Abriendo expediente…'}</p>
      </main>
    );
  return <Board category={category} level={level} day={day} culprit={culprit} />;
}

const fingerprint = (level: Level) =>
  [...JSON.stringify([level.solution, level.rows.map((r) => r.values.map((v) => v.id))])].reduce((h, ch) => (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0, 0);

/** Phone share sheet (WhatsApp and friends); where there is none, copy to the clipboard. */
function share(text: string) {
  const url = location.origin + location.pathname;
  if (navigator.share) navigator.share({ text, url }).catch(() => {});
  else navigator.clipboard?.writeText(`${text} ${url}`).then(() => alert('Copiado.'), () => {});
}

function Board({ category, level, day, culprit }: { category: Category; level: Level; day?: string; culprit?: boolean }) {
  const section = culprit ? CULPRIT : category;
  const home = day ? '#/' : `#/c/${section.id}`;
  const story = useMemo(() => (culprit ? mystery(level) : null), [culprit, level]);
  // Tied to the board itself: if the data changes a case, its half-played state is not reused.
  const key = `${day ? `diario:${day}` : `${section.id}:${level.id}`}:${fingerprint(level)}`;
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
  const questioning = !!story && progress.placed.length === total && !result;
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
    if (next.placed.length === total && !story) finish(next);
    else play('ok');
  }

  function finish(done: Progress) {
    setResult(day ? finishDaily(day, done) : finishCase(section.id, level.id, done));
    play('win');
  }

  function accuse(suspect: number) {
    if (suspect === story!.culprit) return finish(progress);
    play('bad');
    setMessage(`${level.rows[0].values[suspect].label} es inocente. Perdiste una vida.`);
    setProgress({ ...progress, lives: progress.lives - 1, errors: progress.errors + 1 });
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
    return level.clues.flatMap((c, i) => (solved[i] || c.hidden ? [] : c.refs)).find(free)
      ?? level.rows.flatMap((row, r) => row.values.map((_, v): [number, number] => [r, v])).find(free);
  }

  const keyClue = level.clues.findIndex((c, i) => !solved[i] && !c.hidden);
  const addLife = () => setProgress((p) => ({ ...p, lives: p.lives + 1 }));
  const items: ShopItem[] = [
    { label: 'Revelar una celda', price: PRICES.cell, disabled: !!result || lost, buy: () => { const m = missing(); if (m) place(...m); setShop(false); } },
    { label: 'Recargar 1 vida', price: PRICES.life, disabled: !!result || progress.lives >= maxLives(save), buy: () => { addLife(); setShop(false); } },
    {
      label: 'Marcar la pista clave', price: PRICES.clue, disabled: !!result || lost || keyClue < 0, buy: () => {
        const i = keyClue;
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

  const revealClue = () => {
    if (!spend(PRICES.clue)) return setMessage(`Te faltan monedas: cuesta ${PRICES.clue}.`);
    play('hint');
    const next = { ...progress, revealed: true };
    setProgress(next);
    saveProgress(key, next);
  };
  const shown = level.clues.map((c) => !c.hidden || !!progress.revealed);
  const done = solved.filter((x, i) => x && shown[i]).length;
  const count = shown.filter(Boolean).length;

  const row = picker && level.rows[picker.row];
  const usedIds = new Set(row ? row.values.filter((_, v) => placed.has(`${picker!.row}:${v}`)).map((v) => v.id) : []);
  const round = 'relative grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full border-[3px] border-folder shadow-[0_4px_0_#8c2d35] disabled:opacity-50';
  const badge = 'absolute -top-1.5 -right-1.5 rounded-full bg-white px-1.5 text-xs font-extrabold text-ink';

  return (
    <div className="mx-auto flex h-dvh max-w-2xl flex-col overflow-hidden lg:max-w-6xl">
      <header className="flex items-center justify-between gap-2 px-2 pt-1.5 pb-0.5">
        <div className="flex w-24"><Back href={home} /></div>
        <div className="text-center leading-none">
          <h1 className="text-xl font-extrabold">{day ? 'Caso del día' : culprit ? `Culpable ${level.id}` : `Caso ${level.id}`}</h1>
          <span role="img" aria-label={`${progress.lives} vidas`} className="flex justify-center gap-0.5">
            {Array.from({ length: Math.max(maxLives(save), progress.lives) }, (_, i) => <Art key={i} name={i < progress.lives ? 'heart' : 'heart-empty'} size={20} />)}
          </span>
          <span className="text-[11px] font-bold text-white/80 tabular-nums">{day ? category.name : culprit ? category.name : blockOf(level.id).name} · {clock(progress.seconds)}</span>
        </div>
        <div className="flex w-24 justify-end"><Coins onClick={() => setShop(true)} /></div>
      </header>

      {/* Phone: grid on top, clues scroll below. Wide screens: side by side. */}
      <div className="flex min-h-0 flex-1 flex-col landscape:md:flex-row">
        <div className="shrink-0 px-2 landscape:md:flex-1 landscape:md:self-center landscape:md:overflow-y-auto">
          <PuzzleGrid level={level} progress={progress} highlight={highlight} onCell={onCell} />
        </div>
        <div className="flex min-h-0 flex-1 flex-col landscape:md:w-[420px] landscape:md:flex-none">
          <p role="status" className="h-5 shrink-0 text-center text-sm font-extrabold text-folder">{message || (mode === 'notes' ? 'Modo notas: tocá una celda' : mode === 'erase' ? 'Tocá una celda para borrar sus notas' : '')}</p>
          {/* Once the grid is complete there is nothing left to note or reveal: the witnesses need the room. */}
          <div className={`shrink-0 items-center gap-2.5 px-3 pb-2.5 ${questioning ? 'hidden' : 'flex'}`}>
            <div className="relative grid h-7 flex-1 place-items-center overflow-hidden rounded-full bg-deep text-sm font-extrabold">
              <span className="absolute inset-y-0 left-0 bg-filled" style={{ width: `${(done / count) * 100}%` }} />
              <span className="relative">Pistas: {done}/{count}</span>
            </div>
            <button type="button" aria-label="Notas" aria-pressed={mode === 'notes'} onClick={() => setMode(mode === 'notes' ? 'play' : 'notes')} className={`${round} ${mode === 'notes' ? 'bg-go' : 'bg-red'}`}><Art name="pencil" size={26} /></button>
            <button type="button" aria-label={`Revelar una celda por ${PRICES.cell} monedas`} onClick={revealCell} disabled={!!result || lost} className={`${round} bg-red`}><Art name="bulb" size={28} /><span aria-hidden="true" className={badge}>{PRICES.cell}</span></button>
            <button type="button" aria-label="Borrar notas" aria-pressed={mode === 'erase'} onClick={() => setMode(mode === 'erase' ? 'play' : 'erase')} className={`${round} ${mode === 'erase' ? 'bg-go' : 'bg-red'}`}><Art name="sponge" size={28} /></button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto rounded-t-[20px] border-t-4 border-[#a8745a] bg-drawer pb-[env(safe-area-inset-bottom)]">
            {story && !questioning && !result && <p className="px-3 pt-2 text-center text-sm font-extrabold text-folder">Desapareció {story.loot}. Completá la grilla y vas a poder acusar.</p>}
            {story && (questioning || result)
              ? <AccusePanel level={level} mystery={story} disabled={!!result || lost} onAccuse={accuse} />
              : <CluePanel level={level} solved={solved} marked={marked} revealed={!!progress.revealed} canPay={save.coins >= PRICES.clue} onReveal={revealClue} />}
          </div>
        </div>
      </div>

      {picker && row && (
        <CellPickerModal row={row} anchor={picker.anchor} used={usedIds} notesMode={mode === 'notes'} crossed={progress.notes[`${picker.row}:${picker.col}`] ?? []} onPick={pick} onClose={closePicker} />
      )}
      {shop && <ShopModal items={items} onClose={() => setShop(false)} />}

      {lost && !shop && (
        <Modal title="Caso fallido" onClose={() => {}}>
          <p className="mb-3 text-center font-bold">Te quedaste sin vidas.</p>
          <div className="flex flex-col gap-3">
            <button type="button" disabled={save.coins < PRICES.life} onClick={() => spend(PRICES.life) && addLife()} className={primary}>Seguir con +1 vida ({PRICES.life})</button>
            <button type="button" onClick={() => { const p = newProgress(true); setProgress(p); saveProgress(key, p); setMessage(''); }} className={secondary}>Reiniciar gratis</button>
            <a href={home} className="grid min-h-11 place-items-center font-bold">Salir</a>
          </div>
        </Modal>
      )}

      {result && (
        <Modal title="Caso resuelto" onClose={() => (location.hash = home)}>
          {Array.from({ length: 24 }, (_, i) => (
            <span key={i} aria-hidden="true" className="confetti" style={{ left: `${(i * 37) % 100}%`, background: ['#ffd23f', '#ff8fc7', '#6cbf45', '#4a90d9'][i % 4], animationDelay: `${(i % 8) * 70}ms` }} />
          ))}
          {story && <p className="mb-2 text-center text-lg font-extrabold">Fue {level.rows[0].values[story.culprit].label}.</p>}
          <p className="mb-2 text-center font-bold">En {clock(progress.seconds)}, {progress.errors === 0 ? 'sin errores' : `con ${progress.errors} error(es)`}.</p>
          {result.lines.map(([label, value]) => (
            <p key={label} className="flex justify-between border-b-2 border-card py-1 font-semibold"><span>{label}</span><span>+{value}</span></p>
          ))}
          <p className="flex items-center justify-between py-2 text-lg font-extrabold"><span>Monedas ganadas</span><span className="flex items-center gap-1"><Art name="coin" size={20} />+{result.total}</span></p>
          <div className="flex flex-col gap-3">
            {!day && level.id < LEVELS && <a href={`#/jugar/${section.id}/${level.id + 1}`} className={primary}>Siguiente caso</a>}
            {day && <button type="button" onClick={() => share(`Detectives, caso del día ${day}: resuelto en ${clock(progress.seconds)}, ${progress.errors === 0 ? 'sin errores' : `con ${progress.errors} error(es)`}.`)} className={primary}>Compartir resultado</button>}
            <a href={home} className={secondary}>{day ? 'Volver al inicio' : `Volver a ${section.name}`}</a>
          </div>
        </Modal>
      )}
    </div>
  );
}
