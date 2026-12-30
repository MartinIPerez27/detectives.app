import { useState } from 'react';
import type { Value, Visual } from '../types';
import { asset } from './Art';

function Monogram({ text, color }: { text: string; color?: string }) {
  return (
    <span aria-hidden="true" className={`grid aspect-square h-full place-items-center rounded-full border-2 border-white text-[0.8em] leading-none font-extrabold ${color ? 'text-ink' : 'bg-red text-white'}`} style={{ background: color }}>
      {text}
    </span>
  );
}

export function Picture({ visual, label }: { visual: Visual; label: string }) {
  const [broken, setBroken] = useState(false);
  if (visual.type === 'monogram' || broken) return visual.type === 'monogram' ? <Monogram text={visual.value} color={visual.color} /> : <Monogram text={label[0]} />;
  const src =
    visual.type === 'face' ? asset(`people/${visual.value}.svg`)
    : visual.type === 'icon' ? asset(`items/${visual.value}.svg`)
    : visual.type === 'flag' ? asset(`flags/${visual.value}.svg`)
    : visual.type === 'simple-icon' ? asset(`marcas/${visual.value}.svg`)
    : `${import.meta.env.BASE_URL}${visual.value}`;
  // Logos keep a white chip so dark marks stay visible.
  const chip = visual.type === 'flag' ? 'rounded-[5px] border-2 border-white' : visual.type === 'simple-icon' || visual.type === 'image' ? 'rounded-lg bg-white p-1' : '';
  return <img src={src} alt="" draggable={false} onError={() => setBroken(true)} className={`max-h-full max-w-full object-contain ${chip}`} />;
}

/** Picture (if any) plus name. `size` is the picture box, any CSS length. */
export default function EntityBadge({ value, size, text = 'text-[11px]' }: { value: Value; size: number | string; text?: string }) {
  return (
    <span className="flex w-full min-w-0 flex-col items-center">
      {value.visual && (
        <span className="flex items-center justify-center" style={{ height: size, width: size, maxWidth: '100%' }}>
          <Picture visual={value.visual} label={value.label} />
        </span>
      )}
      <span className={`w-full text-center leading-none font-bold break-words hyphens-auto ${text}`}>{value.label}</span>
    </span>
  );
}
