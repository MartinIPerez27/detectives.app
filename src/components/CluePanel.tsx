import { useState, type ReactNode } from 'react';
import { PRICES } from '../engine/economy';
import type { Clue, Level, Value } from '../types';
import Art from './Art';
import { Picture } from './EntityBadge';
import Modal from './Modal';
import { secondary } from './ui';

const COLORS = ['#2450b0', '#0f6b4c', '#5b2f9e', '#9c2670'];

/** **named** values get their picture and their row's colour. */
export function rich(clue: Pick<Clue, 'text'>, level: Level): ReactNode[] {
  return clue.text.split('**').map((part, i) => {
    // An opening quote travels with the name, after its picture.
    if (!(i % 2)) return part.replace(/«$/, '');
    const quoted = clue.text.split('**')[i - 1].endsWith('«');
    let found: Value | undefined;
    const row = level.rows.findIndex((r) => (found = r.values.find((v) => v.label === part)));
    return (
      <b key={i} style={{ color: row < 0 ? undefined : COLORS[row] }}>
        {found?.visual && (
          <span className="mr-0.5 inline-flex h-[1.4em] w-[1.4em] items-center justify-center align-[-0.3em]">
            <Picture visual={found.visual} label={found.label} />
          </span>
        )}
        {quoted && '«'}
        {part}
      </b>
    );
  });
}

interface Props {
  level: Level;
  solved: boolean[];
  marked: number | null;
  revealed: boolean;
  canPay: boolean;
  onReveal: () => void;
}

export default function CluePanel({ level, solved, marked, revealed, canPay, onReveal }: Props) {
  const clues = level.clues;
  const [open, setOpen] = useState<number | null>(null);
  // Pending clues first, resolved ones sink to the bottom.
  const order = clues.map((_, i) => i).filter((i) => revealed || !clues[i].hidden).sort((a, b) => Number(solved[a]) - Number(solved[b]));
  const hidden = !revealed && clues.some((c) => c.hidden);
  // Few clues get two wide columns and bigger type, so the tray does not sit half empty.
  const roomy = order.length + (hidden ? 1 : 0) <= 8;
  const card = `${roomy ? 'text-[17px] [@media(min-width:768px)_and_(min-height:700px)]:text-[22px]' : 'text-[15px] [@media(min-width:768px)_and_(min-height:700px)]:text-[18px]'} relative flex min-h-[88px] items-center justify-center rounded-xl border-2 px-1.5 py-2 text-center leading-[1.15] font-semibold text-ink shadow-[0_3px_0_rgba(0,0,0,.25)]`;
  return (
    <>
    <ul aria-label="Pistas" className={`grid min-h-full gap-x-2 gap-y-2.5 px-2.5 pt-3 pb-4 [&>li]:max-h-44 [@media(min-width:768px)_and_(min-height:700px)]:[&>li]:max-h-none ${roomy ? 'grid-cols-2' : 'grid-cols-3'}`}>
      {order.map((i) => (
        <li key={i}>
          <button type="button" onClick={() => setOpen(i)} className={`${card} h-full w-full ${solved[i] ? 'border-[#8fc46a] bg-[#cdebb0]' : marked === i ? 'border-red bg-[#ffe27a]' : 'border-card-edge bg-card'}`}>
            <span className={`absolute -top-1.5 -left-1 grid h-[18px] w-[18px] place-items-center rounded-[5px] border-2 border-cream text-xs font-extrabold ${solved[i] ? 'bg-[#1f9d57] text-white' : 'bg-drawer'}`}>
              {solved[i] && <span aria-label="Resuelta">✓</span>}
            </span>
            <span className={solved[i] ? 'opacity-70' : ''}>
              {rich(clues[i], level)}
              {clues[i].know && <span className="mt-0.5 block text-[11px] font-extrabold text-[#a3312f]">Saber del tema</span>}
            </span>
          </button>
        </li>
      ))}
      {hidden && (
        <li>
          <button type="button" onClick={onReveal} aria-disabled={!canPay} className={`${card} h-full w-full flex-col border-[#7fa8e0] bg-[#cfe4ff] font-extrabold text-[#2b55a0] ${canPay ? '' : 'opacity-60'}`}>
            <Art name="question" size={26} />
            Revelar · {PRICES.clue}
          </button>
        </li>
      )}
    </ul>
    {open !== null && clues[open] && (
      <Modal title={clues[open].know ? 'Saber del tema' : solved[open] ? 'Pista resuelta' : 'Pista'} onClose={() => setOpen(null)}>
        <p className="mb-4 text-center text-2xl leading-snug font-semibold">{rich(clues[open], level)}</p>
        <button type="button" onClick={() => setOpen(null)} className={secondary}>Cerrar</button>
      </Modal>
    )}
    </>
  );
}
