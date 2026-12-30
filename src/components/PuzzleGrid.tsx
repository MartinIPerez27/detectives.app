import { colsOf } from '../engine/solver';
import type { Level } from '../types';
import type { Progress } from '../store/gameStore';
import Art, { asset } from './Art';
import EntityBadge, { Picture } from './EntityBadge';

interface Props {
  level: Level;
  progress: Progress;
  highlight: string | null;
  onCell: (row: number, col: number, el: HTMLElement) => void;
}

const LINK = ['#ffd23f', '#ff8fc7'];

export default function PuzzleGrid({ level, progress, highlight, onCell }: Props) {
  const n = level.cols;
  const placed = new Set(progress.placed);
  const narrow = n >= 5;
  const columns = { gridTemplateColumns: `${narrow ? 56 : 72}px repeat(${n}, minmax(0, 1fr))` };
  // Heights follow the screen so the clues always keep room below.
  const cell = `clamp(44px, ${level.rows.length > 3 ? 7.2 : 8.2}dvh, 76px)`;
  const art = `calc(${cell} - 17px)`;
  const people = level.rows[0];
  const personAt = (c: number) => {
    const here = people.values.filter((_, v) => level.solution[0][v] & (1 << c));
    return here.length === 1 && placed.has(`0:${people.values.indexOf(here[0])}`) ? here[0].id : undefined;
  };

  return (
    <div className="mx-auto w-full max-w-[720px]">
      {/* One case folder per position */}
      <div className="grid pb-1.5" style={columns}>
        <span />
        {Array.from({ length: n }, (_, c) => {
          const who = personAt(c);
          return (
            <div key={c} className="mx-0.5 flex min-w-0 flex-col">
              <span className="h-2 w-3/5 rounded-t-lg bg-tab" />
              <span className="flex justify-center rounded-tr-lg border-t-[3px] border-tab bg-folder pt-0.5">
                <img src={who ? asset(`people/${who}.svg`) : asset('items/unknown.svg')} alt="" draggable={false} className={who ? '' : 'p-1.5'} style={{ height: `clamp(38px, 7.6dvh, 72px)`, maxWidth: '100%' }} />
              </span>
              <span className="rounded-b-md bg-cream text-center text-xs leading-5 font-extrabold text-ink">{'ABCDEF'[c]}</span>
            </div>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-xl border-2 border-rule bg-slot">
        {level.rows.map((row, r) => {
          const linked = level.solution[r].map(colsOf).filter((cols) => cols.length === 2);
          return (
            <div key={row.key} className={`grid ${r ? 'border-t-2 border-rule' : ''}`} style={columns}>
              <div className={`flex items-center justify-center bg-label px-0.5 text-center leading-none font-extrabold break-words ${narrow ? 'text-[11px]' : 'text-[13px]'}`}>{row.label}</div>
              {Array.from({ length: n }, (_, c) => {
                const values = row.values.map((value, v) => ({ value, v })).filter(({ v }) => level.solution[r][v] & (1 << c));
                const known = values.filter(({ v }) => placed.has(`${r}:${v}`));
                const lock = level.locks.find((l) => l.row === r && l.col === c);
                const locked = !!lock && placed.size < lock.after && known.length === 0;
                const split = values.length === 2;
                const full = known.length === values.length;
                const notes = (progress.notes[`${r}:${c}`] ?? []).map((id) => row.values.find((x) => x.id === id)).filter((x) => !!x);
                const link = linked.findIndex((cols) => cols.includes(c));
                const state = full ? 'resuelta' : locked ? `bloqueada, faltan ${lock!.after - placed.size} aciertos` : 'sin resolver';
                const shared = link >= 0 ? `, comparte opción con ${linked[link].filter((x) => x !== c).map((x) => 'ABCDEF'[x])}` : '';
                return (
                  <button
                    key={c}
                    type="button"
                    disabled={locked || full}
                    onClick={(e) => onCell(r, c, e.currentTarget)}
                    aria-label={`${row.label}, posición ${'ABCDEF'[c]}: ${known.map((k) => k.value.label).join(' y ')} ${state}${shared}`}
                    className={`relative flex min-w-0 flex-col items-center justify-center overflow-hidden border-l-2 border-rule px-px ${highlight === `${r}:${c}` ? 'bg-red' : locked ? 'bg-rule text-ink' : full ? 'bg-filled' : ''}`}
                    style={{ height: cell, boxShadow: link >= 0 ? `inset 0 0 0 3px ${LINK[link]}` : undefined }}
                  >
                    {link >= 0 && (
                      <span aria-hidden="true" className="absolute top-0 right-0 border-t-[15px] border-l-[15px] border-l-transparent" style={{ borderTopColor: LINK[link] }} />
                    )}
                    {split ? (
                      <>
                        <svg aria-hidden="true" viewBox="0 0 10 10" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
                          <path d="M0 10L10 0" stroke="#f4efe4" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                        </svg>
                        {[0, 1].map((i) => (
                          <span key={i} className={`absolute flex h-[62%] w-[66%] items-center justify-center ${i ? 'right-0 bottom-0' : 'top-0 left-0'}`}>
                            {known[i]?.value.visual && <Picture visual={known[i].value.visual!} label={known[i].value.label} />}
                          </span>
                        ))}
                      </>
                    ) : known.length ? (
                      <EntityBadge value={known[0].value} size={narrow && known[0].value.label.length > 8 ? `calc(${cell} - 27px)` : art} text={narrow ? 'text-[10px]' : 'text-xs'} />
                    ) : locked ? (
                      <span className="flex flex-col items-center text-xs leading-none font-extrabold">
                        <Art name="lock" size={22} />
                        {lock!.after - placed.size}
                      </span>
                    ) : (
                      notes.map((x) => (
                        <span key={x.id} className="w-full truncate text-[11px] leading-tight text-white/75 line-through">{x.label}</span>
                      ))
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
