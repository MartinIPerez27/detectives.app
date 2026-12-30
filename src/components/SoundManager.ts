import { getSave } from '../store/gameStore';

let ctx: AudioContext | undefined;

const SOUNDS = {
  tap: [[440, 0.04]],
  ok: [[523, 0.08], [784, 0.12]],
  bad: [[196, 0.12], [147, 0.16]],
  hint: [[660, 0.08], [880, 0.08]],
  win: [[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.22]],
} as const;

export function play(name: keyof typeof SOUNDS) {
  const { sound, vibration } = getSave();
  if (vibration && name === 'bad') navigator.vibrate?.(80);
  if (!sound || !window.AudioContext) return;
  ctx ??= new AudioContext();
  void ctx.resume();
  let at = ctx.currentTime;
  for (const [freq, length] of SOUNDS[name]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(at);
    osc.stop(at + length);
    at += length * 0.8;
  }
}
