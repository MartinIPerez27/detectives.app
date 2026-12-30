import type { ReactNode } from 'react';
import { useSave } from '../store/gameStore';
import Art from './Art';

export function Back({ href }: { href: string }) {
  return (
    <a href={href} aria-label="Volver" className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-wood shadow-[0_3px_0_#6e3d25]">
      <Art name="back" size={26} />
    </a>
  );
}

export function Coins({ onClick }: { onClick?: () => void }) {
  const { coins } = useSave();
  const cls = 'flex min-h-11 shrink-0 items-center gap-1 rounded-full bg-deep px-3 font-extrabold tabular-nums';
  const inner = <><Art name="coin" size={20} />{coins}</>;
  return onClick ? (
    <button type="button" onClick={onClick} className={cls} aria-label={`Tienda, tenés ${coins} monedas`}>
      {inner}
      <span aria-hidden="true" className="grid h-5 w-5 place-items-center rounded-full bg-go leading-none text-ink">+</span>
    </button>
  ) : (
    <span className={cls}><span className="sr-only">Monedas: </span>{inner}</span>
  );
}

export default function Header({ title, back, children }: { title: string; back?: string; children?: ReactNode }) {
  return (
    <header className="flex items-center gap-2 px-3 py-2">
      {back !== undefined && <Back href={back} />}
      <h1 className="min-w-0 flex-1 text-2xl leading-tight font-extrabold">{title}</h1>
      {children}
      <Coins />
    </header>
  );
}
