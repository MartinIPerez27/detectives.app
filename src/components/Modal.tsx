import { useEffect, useRef, type ReactNode } from 'react';

export default function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!ref.current!.open) ref.current!.showModal(); }, []);
  return (
    <dialog ref={ref} aria-label={title} onClose={onClose} className="pop m-auto max-h-[92dvh] w-[min(360px,calc(100vw-24px))] rounded-3xl border-4 border-card-edge bg-cream p-4 text-ink backdrop:bg-black/60">
      <h2 className="mb-3 text-center text-2xl leading-tight font-extrabold">{title}</h2>
      {children}
    </dialog>
  );
}
