export type GameId = 'sospechoso' | 'linea' | 'intruso';

export const GAMES: { id: GameId; name: string; icon: string; how: string }[] = [
  { id: 'sospechoso', name: 'El sospechoso', icon: 'detective', how: 'Adiviná quién es con la menor cantidad de pistas.' },
  { id: 'linea', name: 'Línea de tiempo', icon: 'hourglass-not-done', how: 'Tocá los hechos del más antiguo al más nuevo.' },
  { id: 'intruso', name: 'El intruso', icon: 'alien', how: 'Tocá el que no encaja con los otros tres.' },
];
