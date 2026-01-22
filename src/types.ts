export interface Position {
  row: number;
  col: number;
}

export enum Direction {
  Up = 'up',
  Down = 'down',
  Left = 'left',
  Right = 'right'
}

export interface GameState {
  snake: Position[];
  direction: Direction;
  apple: Position;
  running: boolean;
  score: number;
  intervalMs: number;
  gameOver: boolean;
}

export interface GridInfo {
  cells: HTMLElement[];
  width: number;
  height: number;
}