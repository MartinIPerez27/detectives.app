import type { Category } from '../types';

// To add a category: add data/facts/<id>.json, an entry here and its row phrasing in scripts/generate-levels.ts.
export const CATEGORIES: Category[] = [
  { id: 'futbol', name: 'Fútbol', group: 'Deportes', color: '#3B8EA5', icon: 'soccer-ball', columnNoun: 'Hincha' },
  { id: 'basquet', name: 'Básquet', group: 'Deportes', color: '#3B8EA5', icon: 'basketball', columnNoun: 'Hincha' },
  { id: 'tenis', name: 'Tenis', group: 'Deportes', color: '#3B8EA5', icon: 'tennis', columnNoun: 'Hincha' },
  { id: 'formula1', name: 'Fórmula 1', group: 'Deportes', color: '#3B8EA5', icon: 'racing-car', columnNoun: 'Hincha' },
  { id: 'argentina', name: 'Argentina', group: 'Historia y Mundo', color: '#3B8EA5', icon: 'mate', columnNoun: 'Turista' },
  { id: 'animales', name: 'Animales', group: 'Ciencia y Tecnología', color: '#3B8EA5', icon: 'lion', columnNoun: 'Explorador' },
  { id: 'geografia', name: 'Geografía', group: 'Historia y Mundo', color: '#3B8EA5', icon: 'globe', columnNoun: 'Viajero' },
  { id: 'mitologia', name: 'Mitología', group: 'Misterio y Fe', color: '#8A6BBF', icon: 'temple', columnNoun: 'Cronista' },
  { id: 'historia', name: 'Historia', group: 'Historia y Mundo', color: '#3B8EA5', icon: 'crossed-swords', columnNoun: 'Historiador' },
  { id: 'imperios_antiguos', name: 'Imperios Antiguos', group: 'Historia y Mundo', color: '#3B8EA5', icon: 'amphora', columnNoun: 'Arqueólogo' },
  { id: 'ciencia_espacio', name: 'Ciencia y Espacio', group: 'Ciencia y Tecnología', color: '#3B8EA5', icon: 'rocket', columnNoun: 'Investigador' },
  { id: 'tecnologia', name: 'Tecnología e Inventos', group: 'Ciencia y Tecnología', color: '#3B8EA5', icon: 'light-bulb', columnNoun: 'Inventor' },
  { id: 'cine_series', name: 'Cine y Series', group: 'Cultura Pop', color: '#3B8EA5', icon: 'clapper-board', columnNoun: 'Espectador' },
  { id: 'musica', name: 'Música', group: 'Cultura Pop', color: '#3B8EA5', icon: 'guitar', columnNoun: 'Oyente' },
  { id: 'videojuegos', name: 'Videojuegos', group: 'Cultura Pop', color: '#3B8EA5', icon: 'video-game', columnNoun: 'Jugador' },
  { id: 'superheroes', name: 'Superhéroes', group: 'Cultura Pop', color: '#3B8EA5', icon: 'woman-superhero', columnNoun: 'Coleccionista' },
  { id: 'biblia', name: 'La Biblia', group: 'Misterio y Fe', color: '#3B8EA5', icon: 'open-book', columnNoun: 'Lector' },
  { id: 'misterios', name: 'Misterios sin Resolver', group: 'Misterio y Fe', color: '#3B8EA5', icon: 'magnifying-glass-tilted-left', columnNoun: 'Sabueso' },
  { id: 'asesinos_seriales', name: 'Asesinos Seriales', group: 'Misterio y Fe', color: '#3B8EA5', icon: 'card-file-box', columnNoun: 'Perito' },
  { id: 'deportes', name: 'Otros Deportes', group: 'Deportes', color: '#3B8EA5', icon: 'soccer-ball', columnNoun: 'Cronista' },
  { id: 'comidas', name: 'Comidas del Mundo', group: 'Historia y Mundo', color: '#3B8EA5', icon: 'shallow-pan-of-food', columnNoun: 'Comensal' },
  { id: 'monumentos', name: 'Monumentos y Maravillas', group: 'Historia y Mundo', color: '#3B8EA5', icon: 'statue-of-liberty', columnNoun: 'Turista' },
  { id: 'cuerpo', name: 'Cuerpo Humano', group: 'Ciencia y Tecnología', color: '#3B8EA5', icon: 'anatomical-heart', columnNoun: 'Doctor' },
  { id: 'marcas', name: 'Marcas y Logos', group: 'Deportes y Marcas', color: '#C2703D', icon: 'bags', columnNoun: 'Cliente' },
];
