export type Visual =
  | { type: 'flag' | 'simple-icon' | 'image' | 'monogram'; value: string; color?: string }
  | { type: 'face' | 'icon'; value: string };

export interface Fact {
  id: string;
  name: string;
  /** Kind of thing within a category (club, jugador...). */
  kind?: string;
  /** A case never shows two entities of the same group. */
  group?: string;
  attrs: Record<string, string>;
  triviaHints: string[];
  visual: Visual;
}

export interface Value { id: string; label: string; visual?: Visual }
export interface Row {
  /** How a clue talks about a value of this row: 'pagó con {x}'. */
  verb?: string;
  key: string; label: string; icon: string; values: Value[] }

/** A value is addressed by [row, index]. */
export type Ref = [number, number];

export type ClueType = 'at' | 'notAt' | 'same' | 'notSame' | 'next' | 'notNext' | 'dist' | 'left' | 'either';

export interface Clue {
  type: ClueType;
  refs: Ref[];
  /** Column for at/notAt, distance for dist. */
  n?: number;
  /** **bold** marks the named values. */
  text: string;
  know?: boolean;
  /** Extra clue the player can pay to see. */
  hidden?: boolean;
}

export interface Lock { row: number; col: number; after: number }

export interface Level {
  id: number;
  cols: number;
  rows: Row[];
  /** solution[row][value] = bitmask of the columns that value occupies. */
  solution: number[][];
  clues: Clue[];
  locks: Lock[];
}

export interface Category {
  id: string;
  name: string;
  group: string;
  color: string;
  icon: string;
  columnNoun: string;
}
