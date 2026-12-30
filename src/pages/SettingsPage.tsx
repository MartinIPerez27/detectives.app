import { useState, type ChangeEvent } from 'react';
import Header from '../components/Header';
import ShopModal from '../components/ShopModal';
import { getSave, parseSave, resetSave, update, useSave } from '../store/gameStore';

export default function SettingsPage() {
  const save = useSave();
  const [shop, setShop] = useState(false);
  const [message, setMessage] = useState('');

  function exportSave() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(getSave())], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'detectives-progreso.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function importSave(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const data = parseSave(await file.text());
    if (!data) return setMessage('Ese archivo no es un respaldo de Detectives.');
    if (!confirm('¿Reemplazar tu progreso actual por el del archivo?')) return;
    update(data);
    setMessage('Progreso importado.');
  }

  const row = 'flex min-h-13 w-full items-center justify-between border-b border-line px-4 text-left last:border-0';
  const toggle = (label: string, key: 'dark' | 'sound' | 'vibration') => (
    <label className={row}>{label}<input type="checkbox" className="h-5 w-5 accent-accent" checked={save[key]} onChange={(e) => update({ [key]: e.target.checked })} /></label>
  );

  return (
    <main className="mx-auto max-w-2xl pb-6">
      <Header title="Ajustes" back="#/" />
      <div className="mx-3 rounded-2xl bg-paper">
        {toggle('Modo oscuro', 'dark')}
        {toggle('Sonido', 'sound')}
        {toggle('Vibración', 'vibration')}
        <button type="button" className={row} onClick={() => setShop(true)}>Temas y mejoras</button>
      </div>
      <p className="px-4 pt-4 pb-1 text-sm text-mute">Mejor racha: {save.bestStreak}. Casos sin errores: {Object.values(save.done).flatMap((d) => Object.values(d)).filter((d) => d.perfect).length}.</p>
      <div className="mx-3 rounded-2xl bg-paper">
        <button type="button" className={row} onClick={exportSave}>Exportar progreso (.json)</button>
        <label className={`${row} cursor-pointer`}>Importar progreso (.json)<input type="file" accept="application/json,.json" className="sr-only" onChange={importSave} /></label>
        <button type="button" className={`${row} text-accent`} onClick={() => confirm('¿Borrar todo el progreso? No se puede deshacer.') && resetSave()}>Reiniciar datos</button>
      </div>
      <p role="status" className="px-4 pt-3 text-sm font-bold">{message}</p>
      {shop && <ShopModal onClose={() => setShop(false)} />}
    </main>
  );
}
