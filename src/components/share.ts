/** Phone share sheet (WhatsApp and friends); where there is none, copy to the clipboard. */
export function share(text: string) {
  const url = location.origin + location.pathname;
  if (navigator.share) navigator.share({ text, url }).catch(() => {});
  else navigator.clipboard?.writeText(`${text} ${url}`).then(() => alert('Copiado.'), () => {});
}
