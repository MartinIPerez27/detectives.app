// Original characters: [skin, hair, shirt, hair behind, hair in front, extra]
const INK = '#1D1A2B';
const P: Record<string, [string, string, string, string, string, string?]> = {
  lucia: ['#F4C7A1', '#D9622B', '#2FA58A', 'M12 30C6 6 54 6 48 30L52 50H42V28H18V50H8Z', 'M15 27C16 14 30 11 34 14C36 20 42 22 45 24C46 12 14 8 15 27Z'],
  nacho: ['#D99A6C', '#3B2618', '#E0574F', '', 'M15 25C11 8 50 6 45 26C42 18 34 20 24 16C20 18 17 20 15 25Z', 'mustache'],
  tomas: ['#F6D2B5', '#E8B93C', '#4C6FE0', '', 'M14 24L12 14L21 17L23 7L31 14L40 8L40 17L48 15L46 26C40 17 22 17 14 24Z', 'glasses'],
  caro: ['#A9714B', '#231B22', '#F08A3C', 'M10 30C4 -2 56 -2 50 30C54 40 44 42 44 34H16C16 42 6 40 10 30Z', 'M15 24C20 22 26 18 29 13C34 20 40 22 45 23C46 6 14 6 15 24Z', 'earrings'],
  abril: ['#F1CBB0', '#7B4BC4', '#D84C8B', 'M14 24C-2 22 2 50 14 44ZM46 24C62 22 58 50 46 44Z', 'M15 26C10 4 50 4 45 26C38 22 34 16 30 14C27 19 21 24 15 26Z'],
  beto: ['#C98D63', '#8A8F99', '#5C8F3A', '', 'M13 22C12 6 48 6 47 22Z', 'cap'],
  mora: ['#8A5A3B', '#2A1A12', '#E8B93C', 'M30 2a10 10 0 110 20a10 10 0 110-20Z', 'M15 27C12 8 48 8 45 27C40 16 20 16 15 27Z'],
  juli: ['#EBC1A0', '#A4362B', '#3F6E8C', 'M11 28C8 8 52 8 49 28L49 44L40 40V26H20V40L11 44Z', 'M15 24C18 10 42 10 45 24C36 20 24 20 15 24Z', 'glasses'],
};

export default function Face({ id }: { id?: string }) {
  const p = id ? P[id] : undefined;
  if (!p)
    return (
      <svg aria-hidden="true" viewBox="0 0 60 60" className="h-full w-full text-mute">
        <g fill="currentColor" opacity=".25"><circle cx="30" cy="25" r="14" /><path d="M8 58C10 36 50 36 52 58Z" /></g>
        <text x="30" y="31" fontSize="18" fontWeight="700" textAnchor="middle" fill="currentColor">?</text>
      </svg>
    );
  const [skin, hair, shirt, back, front, extra] = p;
  return (
    <svg aria-hidden="true" viewBox="0 0 60 60" className="h-full w-full">
      {back && <path d={back} fill={hair} />}
      <path d="M8 60C10 40 50 40 52 60Z" fill={shirt} />
      <ellipse cx="30" cy="29" rx="15" ry="16" fill={skin} />
      <circle cx="23.5" cy="29" r="2.2" fill={INK} />
      <circle cx="36.5" cy="29" r="2.2" fill={INK} />
      <path d="M24 36q6 6 12 0" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      <path d={front} fill={hair} />
      {extra === 'mustache' && <path d="M22 37q8-5 16 0q-8 3-16 0Z" fill={hair} />}
      {extra === 'glasses' && (
        <g fill="none" stroke={INK} strokeWidth="1.8"><circle cx="23" cy="29" r="5.5" /><circle cx="37" cy="29" r="5.5" /><path d="M28.5 29h3" /></g>
      )}
      {extra === 'earrings' && <g fill="#FFD23F"><circle cx="14" cy="37" r="2.6" /><circle cx="46" cy="37" r="2.6" /></g>}
      {extra === 'cap' && <><path d="M11 21H49V17C44 3 16 3 11 17Z" fill="#B23A48" /><path d="M8 21h44v4H8Z" fill="#7E2531" /></>}
    </svg>
  );
}
