export const asset = (path: string) => `${import.meta.env.BASE_URL}assets/${path}`;

/** Decorative illustration from public/assets/items. */
export default function Art({ name, size, className = '' }: { name: string; size: number | string; className?: string }) {
  return <img src={asset(`items/${name}.svg`)} alt="" draggable={false} className={`shrink-0 ${className}`} style={{ width: size, height: size }} />;
}
