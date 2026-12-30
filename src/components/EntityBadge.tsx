import { useLayoutEffect, useRef, useState } from 'react';
import type { Value, Visual } from '../types';
import { asset } from './Art';

const isLight = (hex: string) => [1, 3, 5].reduce((sum, i, n) => sum + parseInt(hex.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][n], 0) > 140;

function Monogram({ text, color }: { text: string; color?: string }) {
  return (
    <span aria-hidden="true" className={`grid aspect-square h-full place-items-center rounded-full border-2 border-white text-[0.8em] leading-none font-extrabold ${color ? '' : 'bg-red text-white'}`} style={color ? { background: color, color: isLight(color) ? '#2a2440' : '#fff' } : undefined}>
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
  const chip = visual.type === 'flag' ? 'rounded-[5px] border-2 border-white' : visual.type === 'simple-icon' || visual.type === 'image' ? 'rounded-lg bg-white p-0.5' : '';
  return <img src={src} alt="" draggable={false} onError={() => setBroken(true)} className={`max-h-full max-w-full object-contain ${chip}`} />;
}

/** Shrinks name, then picture, until the badge fits its box without cutting any text. */
function fit(box: HTMLElement) {
  const host = box.parentElement!;
  const picture = box.querySelector<HTMLElement>('[data-picture]');
  const label = box.lastElementChild as HTMLElement;
  label.style.fontSize = label.style.overflowWrap = '';
  if (picture) picture.style.height = picture.style.width = picture.dataset.size!;
  let font = parseFloat(getComputedStyle(label).fontSize);
  let side = picture?.offsetHeight ?? 0;
  const shrinkFont = () => (label.style.fontSize = `${(font -= 0.5)}px`);
  while (font > 6 && label.scrollWidth > label.clientWidth) shrinkFont();
  while (box.offsetHeight > host.clientHeight) {
    if (picture && side > 16) picture.style.height = picture.style.width = `${(side -= 2)}px`;
    else if (font > 7) shrinkFont();
    else break;
  }
  if (label.scrollWidth > label.clientWidth) label.style.overflowWrap = 'anywhere';
}

/** Picture (if any) plus name. `size` is the picture box, any CSS length. */
export default function EntityBadge({ value, size, text = 'text-[11px]' }: { value: Value; size: number | string; text?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const length = typeof size === 'number' ? `${size}px` : size;
  useLayoutEffect(() => {
    const box = ref.current!;
    fit(box);
    // Again when the box resizes (rotation) and once the web font is in.
    const observer = new ResizeObserver(() => fit(box));
    observer.observe(box.parentElement!);
    document.fonts.ready.then(() => box.isConnected && fit(box));
    return () => observer.disconnect();
  }, [value, length, text]);
  return (
    <span ref={ref} className="flex w-full min-w-0 shrink-0 flex-col items-center">
      {value.visual && (
        <span data-picture data-size={length} className="flex shrink-0 items-center justify-center" style={{ height: length, width: length, maxWidth: '100%' }}>
          <Picture visual={value.visual} label={value.label} />
        </span>
      )}
      <span className={`w-full text-center leading-none font-bold ${text}`}>{value.label}</span>
    </span>
  );
}
