import { Position, GridInfo } from './types';

export class Renderer {
  private grid: GridInfo;
  private snakeClass = 'gcal-snake-snake';
  private appleClass = 'gcal-snake-apple';

  constructor(grid: GridInfo) {
    this.grid = grid;
    this.initializeCells();
  }

  private initializeCells() {
    this.grid.cells.forEach(cell => {
      cell.setAttribute('data-gcal-snake', '');
    });
  }

  private getCellElement(pos: Position): HTMLElement | null {
    const index = pos.row * this.grid.width + pos.col;
    return this.grid.cells[index] || null;
  }

  renderSnake(snake: Position[]) {
    // Clear previous snake
    this.grid.cells.forEach(cell => cell.classList.remove(this.snakeClass));
    // Add new snake
    snake.forEach(pos => {
      const cell = this.getCellElement(pos);
      if (cell) {
        cell.classList.add(this.snakeClass);
      }
    });
  }

  renderApple(apple: Position) {
    // Clear previous apple
    this.grid.cells.forEach(cell => cell.classList.remove(this.appleClass));
    // Add new apple
    const cell = this.getCellElement(apple);
    if (cell) {
      cell.classList.add(this.appleClass);
    }
  }

  clear() {
    this.grid.cells.forEach(cell => {
      cell.classList.remove(this.snakeClass, this.appleClass);
    });
  }
}