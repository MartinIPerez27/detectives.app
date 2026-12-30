/// <reference types="vite-plugin-pwa/react" />
import { useRegisterSW } from 'virtual:pwa-register/react';

export default function UpdateBanner() {
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW({
    // An installed app can stay open for days: look for a new version now and then.
    onRegisteredSW: (_url, registration) => void (registration && setInterval(() => registration.update(), 30 * 60 * 1000)),
  });
  if (!needRefresh) return null;
  return (
    <div role="status" className="fixed inset-x-2 bottom-2 z-50 mx-auto flex max-w-md items-center gap-3 rounded-2xl border-4 border-card-edge bg-cream p-3 text-ink shadow-xl">
      <span className="flex-1 leading-tight font-bold">Hay una versión nueva</span>
      <button type="button" onClick={() => updateServiceWorker(true)} className="min-h-11 rounded-xl bg-go px-4 font-extrabold shadow-[0_3px_0_#3f7d27]">Actualizar</button>
    </div>
  );
}
