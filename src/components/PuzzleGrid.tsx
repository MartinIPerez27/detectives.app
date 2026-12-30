import { Lock } from 'lucide-react';
import { colsOf } from '../engine/solver';
import type { Level } from '../types';
import type { Progress } from '../store/gameStore';
import EntityBadge, { Picture } from './EntityBadge';
import Face from './Face';
import { ICONS } from './icons';

interface Props {
  level: Level;
  progress: Progress;
  highlight: string | null;
  onCell: (row: number, col: number, el: HTMLElement) => void;
}

export default function PuzzleGrid({ level, progress, highlight, onCell }: Props) {
  const n = level.cols;
  const placed = new Set(progress.placed);
  const columns = { gridTemplateColumns: `36px repeat(${n}, minmax(0, 1fr))` };
  const size = n <= 3 ? 44 : n === 4 ? 36 : 28;
  const people = level.rows[0];
  const personAt = (c: number) => {
    const here = people.values.filter((_, v) => level.solution[0][v] & (1 << c));
    const v = people.values.indexOf(here[0]);
    return here.length === 1 && placed.has(`0:${v}`) ? here[0].id : undefined;
  };

  return (
    <div className="mx-auto w-full max-w-[680px]">
      {/* Suspects hang from one red string */}
      <div className="relative grid pt-2" style={columns}>
        <span aria-hidden="true" className="absolute top-[11px] right-0 left-9 h-px bg-accent" />
        <span />
        {Array.from({ length: n }, (_, c) => (
          <div key={c} className="relative flex flex-col items-center gap-0.5 pt-1.5">
            <span aria-hidden="true" className="absolute top-0 h-[7px] w-[7px] rounded-full bg-accent" />
            <span className="aspect-square w-[min(56px,82%)] overflow-hidden rounded-full border border-line bg-paper">
              <Face id={personAt(c)} />
            </span>
            <span className="font-hand text-sm leading-none">{'ABCDEF'[c]}</span>
          </div>
        ))}
      </div>

      <div className="mt-2 overflow-hidden rounded-2xl border-[1.5px] border-line bg-paper">
        {level.rows.map((row, r) => {
          const Icon = ICONS[row.icon];
          const linked = level.solution[r].map(colsOf).filter((cols) => cols.length === 2);
          return (
            <div key={row.key} className={`relative grid ${r ? 'border-t-[1.5px] border-line' : ''}`} style={columns}>
              <div className="flex flex-col items-center justify-center text-mute" title={row.label}>
                <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
                <span className="sr-only">{row.label}</span>
              </div>
              {Array.from({ length: n }, (_, c) => {
                const values = row.values.map((value, v) => ({ value, v })).filter(({ v }) => level.solution[r][v] & (1 << c));
                const known = values.filter(({ v }) => placed.has(`${r}:${v}`));
                const lock = level.locks.find((l) => l.row === r && l.col === c);
                const locked = !!lock && placed.size < lock.after && known.length === 0;
                const split = values.length === 2;
                const full = known.length === values.length;
                const notes = (progress.notes[`${r}:${c}`] ?? []).map((id) => row.values.find((x) => x.id === id)).filter((x) => !!x);
                const state = full ? 'resuelta' : locked ? `bloqueada, faltan ${lock!.after - placed.size} aciertos` : 'sin resolver';
                return (
                  <button
                    key={c}
                    type="button"
                    disabled={locked || full}
                    onClick={(e) => onCell(r, c, e.currentTarget)}
                    aria-label={`${row.label}, posición ${'ABCDEF'[c]}: ${known.map((k) => k.value.label).join(' y ')} ${state}`}
                    className={`relative flex min-h-[60px] flex-col items-center justify-center gap-0.5 border-l-[1.5px] border-line px-0.5 py-1 ${highlight === `${r}:${c}` ? 'bg-accent/20' : ''}`}
                  >
                    {split ? (
                      <>
                        <svg aria-hidden="true" viewBox="0 0 10 10" preserveAspectRatio="none" className="absolute inset-0 h-full w-full text-mute">
                          <path d="M0 10L10 0" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                        </svg>
                        {[0, 1].map((i) => (
                          <span key={i} className={`absolute h-[46%] w-[55%] ${i ? 'right-0 bottom-0.5' : 'top-0.5 left-0'}`}>
                            {known[i]?.value.visual && <Picture visual={known[i].value.visual!} label={known[i].value.label} />}
                          </span>
                        ))}
                      </>
                    ) : known.length ? (
                      <EntityBadge value={known[0].value} size={size} />
                    ) : locked ? (
                      <span className="flex items-center gap-0.5 text-xs font-bold text-mute">
                        <Lock size={14} aria-hidden="true" />
                        {lock!.after - placed.size}
                      </span>
                    ) : notes.length ? (
                      notes.map((x) => (
                        <span key={x.id} className="w-full truncate font-hand text-[11px] leading-tight text-mute line-through">{x.label}</span>
                      ))
                    ) : (
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-line" />
                    )}
                  </button>
                );
              })}
              {linked.length > 0 && (
                <span aria-hidden="true" className="pointer-events-none absolute top-1 right-0 left-9 h-3 text-accent">
                  {linked.map(([a, b], k) => (
                    <span key={a}>
                      <svg viewBox={`0 0 ${n} 10`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
                        <path d={`M${a + 0.5} 3Q${(a + b + 1) / 2} 13 ${b + 0.5} 3`} fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray={k ? '4 3' : undefined} vectorEffect="non-scaling-stroke" />
                      </svg>
                      {[a, b].map((c) => (
                        <span key={c} className={`absolute top-0 -ml-[3px] h-1.5 w-1.5 rounded-full ${k ? 'border border-accent bg-paper' : 'bg-accent'}`} style={{ left: `${((c + 0.5) / n) * 100}%` }} />
                      ))}
                    </span>
                  ))}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
