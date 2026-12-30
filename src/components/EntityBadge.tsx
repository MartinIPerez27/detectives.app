import { useState } from 'react';
import type { Value, Visual } from '../types';
import Face from './Face';
import { ICONS } from './icons';

function Monogram({ text }: { text: string }) {
  return (
    <span aria-hidden="true" className="grid aspect-square h-full place-items-center rounded-full border-2 border-accent font-hand text-base leading-none text-accent">
      {text}
    </span>
  );
}

function Picture({ visual, label }: { visual: Visual; label: string }) {
  const [broken, setBroken] = useState(false);
  const base = import.meta.env.BASE_URL;
  if (visual.type === 'face') return <Face id={visual.value} />;
  if (visual.type === 'icon') {
    const Icon = ICONS[visual.value];
    return <Icon className="h-full w-full" strokeWidth={1.8} aria-hidden="true" />;
  }
  if (visual.type === 'monogram' || broken) return <Monogram text={visual.type === 'monogram' ? visual.value : label[0]} />;
  const src =
    visual.type === 'flag' ? `${base}assets/flags/${visual.value}.svg`
    : visual.type === 'simple-icon' ? `${base}assets/marcas/${visual.value}.svg`
    : `${base}${visual.value}`;
  // Logos keep a white chip so dark marks stay visible on the dark theme.
  const chip = visual.type === 'flag' ? 'rounded-[3px] ring-1 ring-line' : 'rounded-md bg-white p-0.5';
  return <img src={src} alt="" onError={() => setBroken(true)} className={`max-h-full max-w-full object-contain ${chip}`} />;
}

/** Picture (if any) plus name. `size` is the picture box in px. */
export default function EntityBadge({ value, size, text = 'text-[10px]' }: { value: Value; size: number; text?: string }) {
  return (
    <span className="flex w-full min-w-0 flex-col items-center gap-0.5">
      {value.visual && (
        <span className="flex items-center justify-center" style={{ height: size, width: size }}>
          <Picture visual={value.visual} label={value.label} />
        </span>
      )}
      <span className={`w-full text-center leading-tight font-bold break-words hyphens-auto ${value.visual ? text : 'text-[11px]'}`}>{value.label}</span>
    </span>
  );
}

export { Picture };
