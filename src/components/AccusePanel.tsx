import type { Mystery } from '../engine/culprit';
import type { Level } from '../types';
import { rich } from './CluePanel';
import { Picture } from './EntityBadge';

export default function AccusePanel({ level, mystery, disabled, onAccuse }: { level: Level; mystery: Mystery; disabled: boolean; onAccuse: (suspect: number) => void }) {
  return (
    <section aria-label="Interrogatorio" className="px-3 pt-2 pb-3">
      <h2 className="text-center text-lg leading-tight font-extrabold">¿Quién se llevó {mystery.loot}?</h2>
      <ul className="my-2 flex flex-col gap-1.5">
        {mystery.statements.map((s) => (
          <li key={s.text} className="rounded-xl border-2 border-card-edge bg-card px-2 py-1 text-center text-[15px] leading-tight font-semibold text-ink">{rich(s, level)}</li>
        ))}
      </ul>
      <div className="grid grid-cols-4 gap-1.5">
        {level.rows[0].values.map((v, i) => (
          <button key={v.id} type="button" disabled={disabled} onClick={() => onAccuse(i)} aria-label={`Acusar a ${v.label}`} className="flex min-h-11 items-center justify-center gap-0.5 rounded-xl bg-cream px-0.5 text-[13px] font-extrabold text-ink shadow-[0_3px_0_rgba(0,0,0,.3)] disabled:opacity-50">
            <span className="grid h-9 w-9 shrink-0 place-items-center"><Picture visual={v.visual!} label={v.label} /></span>
            {v.label}
          </button>
        ))}
      </div>
    </section>
  );
}
