import { PRICES, THEMES } from '../engine/economy';
import { spend, update, useSave } from '../store/gameStore';
import Art from './Art';
import Modal from './Modal';
import { secondary } from './ui';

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
      <p className="mb-2 flex items-center justify-center gap-1 font-bold"><Art name="coin" size={18} />Tenés {save.coins} monedas</p>
      <ul className="mb-3 flex max-h-[52dvh] flex-col gap-2 overflow-auto">
        {[...items, ...permanent].map((item) => (
          <li key={item.label}>
            <button type="button" disabled={item.disabled || save.coins < item.price} onClick={() => { if (spend(item.price)) item.buy(); }} className="flex min-h-12 w-full items-center justify-between gap-2 rounded-xl border-2 border-card-edge bg-card px-3 py-1.5 text-left leading-tight font-bold disabled:opacity-45">
              <span>{item.label}</span>
              <span className="flex shrink-0 items-center gap-1 font-extrabold">{item.price ? <><Art name="coin" size={16} />{item.price}</> : 'Usar'}</span>
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={onClose} className={secondary}>Cerrar</button>
    </Modal>
  );
}
