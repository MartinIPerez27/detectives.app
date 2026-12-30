import { useEffect, useRef, type ReactNode } from 'react';

export default function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!ref.current!.open) ref.current!.showModal(); }, []);
  return (
    <dialog ref={ref} aria-label={title} onClose={onClose} className="pop m-auto w-[min(360px,calc(100vw-24px))] rounded-2xl border border-line bg-paper p-4 text-ink backdrop:bg-black/40">
      <h2 className="mb-3 font-hand text-2xl">{title}</h2>
      {children}
    </dialog>
  );
}
