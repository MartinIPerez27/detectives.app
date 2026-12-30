import { Coins } from 'lucide-react';
import { PRICES, THEMES } from '../engine/economy';
import { spend, update, useSave } from '../store/gameStore';
import Modal from './Modal';

export interface ShopItem { label: string; price: number; disabled?: boolean; buy: () => void }

/** `items` are the in-game purchases; permanent upgrades are always listed. */
export default function ShopModal({ items = [], onClose }: { items?: ShopItem[]; onClose: () => void }) {
  const save = useSave();
  const permanent: ShopItem[] = [
    { label: save.extraLife ? '4.ª vida (comprada)' : '4.ª vida permanente', price: PRICES.extraLife, disabled: save.extraLife, buy: () => update({ extraLife: true }) },
    ...THEMES.map((t) => {
      const owned = save.themes.includes(t.id);
      return {
        label: `Tema ${t.name}${save.theme === t.id ? ' (en uso)' : ''}`,
        price: owned ? 0 : PRICES.theme,
        disabled: save.theme === t.id,
        buy: () => update((s) => ({ theme: t.id, themes: owned ? s.themes : [...s.themes, t.id] })),
      };
    }),
  ];
  return (
    <Modal title="Tienda de expediente" onClose={onClose}>
      <p className="mb-2 flex items-center gap-1.5 text-sm text-mute"><Coins size={15} aria-hidden="true" />Tenés {save.coins} monedas</p>
      <ul className="max-h-[55vh] overflow-auto">
        {[...items, ...permanent].map((item) => (
          <li key={item.label} className="border-b border-line">
            <button type="button" disabled={item.disabled || save.coins < item.price} onClick={() => { if (spend(item.price)) item.buy(); }} className="flex min-h-12 w-full items-center justify-between gap-2 py-2 text-left disabled:opacity-45">
              <span>{item.label}</span>
              <span className="shrink-0 font-bold">{item.price || 'Usar'}</span>
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={onClose} className="mt-3 min-h-11 w-full rounded-xl border border-line font-bold">Cerrar</button>
    </Modal>
  );
}
