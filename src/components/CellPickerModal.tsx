import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Row } from '../types';
import EntityBadge from './EntityBadge';

interface Props {
  row: Row;
  anchor: DOMRect;
  used: Set<string>;
  crossed: string[];
  notesMode: boolean;
  onPick: (index: number) => void;
  onClose: () => void;
}

/** Popover next to the tapped cell. */
export default function CellPickerModal({ row, anchor, used, crossed, notesMode, onPick, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [pos, setPos] = useState({ top: anchor.bottom + 6, left: 8 });

  useLayoutEffect(() => {
    const el = ref.current!;
    if (!el.open) el.showModal(); // native focus trap and Escape
    const { offsetWidth: w, offsetHeight: h } = el;
    const left = Math.min(Math.max(8, anchor.left + anchor.width / 2 - w / 2), window.innerWidth - w - 8);
    const below = anchor.bottom + 6;
    setPos({ left, top: below + h > window.innerHeight - 8 ? Math.max(8, anchor.top - h - 6) : below });
  }, [anchor]);

  useEffect(() => {
    window.addEventListener('resize', onClose);
    return () => window.removeEventListener('resize', onClose);
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      aria-label={`${notesMode ? 'Tachar' : 'Elegir'}: ${row.label}`}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="pop m-0 max-h-[70dvh] w-max max-w-[calc(100vw-16px)] rounded-2xl border-4 border-[#4a90d9] bg-[#8cc2f2] p-2 text-ink shadow-xl backdrop:bg-black/30"
      style={{ position: 'fixed', ...pos }}
    >
      {notesMode && <p className="mb-1 text-center text-sm font-bold">Tocá para tachar</p>}
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${Math.min(4, row.values.length)}, 74px)` }}>
        {row.values.map((value, i) => {
          const done = used.has(value.id);
          const out = crossed.includes(value.id);
          return (
            <button
              key={value.id}
              type="button"
              disabled={done}
              aria-pressed={notesMode ? out : undefined}
              onClick={() => onPick(i)}
              className={`flex min-h-[78px] flex-col items-center justify-center rounded-xl border-2 border-ink bg-cream p-1 ${done ? 'opacity-40' : ''} ${out ? 'line-through opacity-50' : ''}`}
            >
              <EntityBadge value={value} size={40} text="text-xs" />
              {done && <span className="text-[10px] leading-none font-bold">ya usada</span>}
            </button>
          );
        })}
      </div>
    </dialog>
  );
}
