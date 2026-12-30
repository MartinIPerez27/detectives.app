import { ChevronLeft, Coins } from 'lucide-react';
import type { ReactNode } from 'react';
import { useSave } from '../store/gameStore';

export default function Header({ title, subtitle, back, children }: { title: string; subtitle?: string; back?: string; children?: ReactNode }) {
  const { coins } = useSave();
  return (
    <header className="flex items-center gap-2 px-3 py-2">
      {back !== undefined && (
        <a href={back} aria-label="Volver" className="-ml-2 grid h-11 w-11 shrink-0 place-items-center"><ChevronLeft size={26} /></a>
      )}
      <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
        <h1 className="font-hand text-2xl leading-tight">{title}</h1>
        {subtitle && <span className="text-xs text-mute">{subtitle}</span>}
      </div>
      {children}
      <span className="flex items-center gap-1 text-sm font-bold"><Coins size={15} className="text-mute" aria-hidden="true" /><span className="sr-only">Monedas: </span>{coins}</span>
    </header>
  );
}
