import { Position, Direction, GameState } from './types';

export class Game {
  private state: GameState;
  private gridWidth: number;
  private gridHeight: number;
  private onUpdate: (state: GameState) => void;
  private onGameOver: (score: number) => void;

  constructor(
    gridWidth: number,
    gridHeight: number,
    onUpdate: (state: GameState) => void,
    onGameOver: (score: number) => void
  ) {
    this.gridWidth = gridWidth;
    this.gridHeight = gridHeight;
    this.onUpdate = onUpdate;
    this.onGameOver = onGameOver;
    this.state = this.initialState();
  }

  private initialState(): GameState {
    const centerRow = Math.floor(this.gridHeight / 2);
    const centerCol = Math.floor(this.gridWidth / 2);
    const snake: Position[] = [
      { row: centerRow, col: centerCol - 2 },
      { row: centerRow, col: centerCol - 1 },
      { row: centerRow, col: centerCol }
    ];
    return {
      snake,
      direction: Direction.Right,
      apple: this.generateApple(snake),
      running: false,
      score: 0,
      intervalMs: 250,
      gameOver: false
    };
  }

  private generateApple(snake: Position[]): Position {
    let apple: Position;
    do {
      apple = {
        row: Math.floor(Math.random() * this.gridHeight),
        col: Math.floor(Math.random() * this.gridWidth)
      };
    } while (snake.some(pos => pos.row === apple.row && pos.col === apple.col));
    return apple;
  }

  private getNextHead(currentHead: Position, direction: Direction): Position {
    switch (direction) {
      case Direction.Up:
        return { row: currentHead.row - 1, col: currentHead.col };
      case Direction.Down:
        return { row: currentHead.row + 1, col: currentHead.col };
      case Direction.Left:
        return { row: currentHead.row, col: currentHead.col - 1 };
      case Direction.Right:
        return { row: currentHead.row, col: currentHead.col + 1 };
    }
  }

  private isValidPosition(pos: Position): boolean {
    return pos.row >= 0 && pos.row < this.gridHeight && pos.col >= 0 && pos.col < this.gridWidth;
  }

  private checkCollision(head: Position, snake: Position[]): boolean {
    return snake.some(pos => pos.row === head.row && pos.col === head.col);
  }

  update() {
    if (!this.state.running) return;

    const head = this.state.snake[this.state.snake.length - 1];
    const nextHead = this.getNextHead(head, this.state.direction);

    if (!this.isValidPosition(nextHead) || this.checkCollision(nextHead, this.state.snake)) {
      this.state.running = false;
      this.state.gameOver = true;
      this.onGameOver(this.state.score);
      return;
    }

    this.state.snake.push(nextHead);

    if (nextHead.row === this.state.apple.row && nextHead.col === this.state.apple.col) {
      // Eat apple
      this.state.score++;
      this.state.apple = this.generateApple(this.state.snake);
    } else {
      // Move
      this.state.snake.shift();
    }

    this.onUpdate(this.state);
  }

  changeDirection(newDirection: Direction) {
    // Prevent 180-degree reversal
    const opposites: Record<Direction, Direction> = {
      [Direction.Up]: Direction.Down,
      [Direction.Down]: Direction.Up,
      [Direction.Left]: Direction.Right,
      [Direction.Right]: Direction.Left
    };
    if (opposites[this.state.direction] !== newDirection) {
      this.state.direction = newDirection;
    }
  }

  start() {
    if (this.state.gameOver) {
      this.reset();
    }
    this.state.running = true;
    this.onUpdate(this.state);
  }

  pause() {
    this.state.running = false;
    this.onUpdate(this.state);
  }

  reset() {
    const currentInterval = this.state.intervalMs;
    this.state = this.initialState();
    this.state.intervalMs = currentInterval;
    this.onUpdate(this.state);
  }

  setSpeed(intervalMs: number) {
    this.state.intervalMs = intervalMs;
  }

  getState(): GameState {
    return { ...this.state };
  }
}