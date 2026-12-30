// Chunky "pressable" looks shared by every screen.
export const primary = 'flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-go px-4 text-lg font-extrabold text-ink shadow-[0_4px_0_#3f7d27] disabled:opacity-45';
export const secondary = 'flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border-2 border-card-edge bg-card px-4 font-extrabold text-ink disabled:opacity-45';
export const chip = (on: boolean) => `min-h-11 shrink-0 rounded-full px-4 text-sm font-extrabold ${on ? 'bg-folder text-ink' : 'bg-deep text-white'}`;
