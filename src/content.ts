import { Game } from './game';
import { Renderer } from './renderer';
import { UI } from './ui';
import { GridInfo, Direction, GameState } from './types';

// Global flag to prevent multiple initializations
declare global {
  var gcalSnakeInitialized: boolean;
  var gcalSnakeInstance: GCalSnake | null;
}

class GCalSnake {
  private game: Game | null = null;
  private renderer: Renderer | null = null;
  private ui: UI | null = null;
  private grid: GridInfo | null = null;
  private gameLoop: number | null = null;
  private highScore = 0;

  constructor() {
    console.log('[GCal Snake] Initializing extension...');
    this.init();
    globalThis.gcalSnakeInstance = this;
  }

  private init() {
    console.log('[GCal Snake] Starting initialization...');
    this.loadSettings();
    this.detectGrid();
    if (this.grid) {
      console.log('[GCal Snake] Grid detected, setting up game...');
      this.setupGame();
      this.setupUI();
      this.setupInput();
      console.log('[GCal Snake] Initialization complete.');
    } else {
      console.log('[GCal Snake] Grid not detected. Extension not active.');
    }
  }

  private detectGrid() {
    console.log('[GCal Snake] Detecting grid...');
    // Find all calendar day cells
    const cells = Array.from(document.querySelectorAll('.RCXPcd')) as HTMLElement[];
    console.log('[GCal Snake] Grid cells found:', cells.length);
    if (cells.length === 0) {
      console.log('[GCal Snake] No grid cells found. Selector may need updating.');
      return;
    }

    // Assume 7 columns (days of week)
    const width = 7;
    const height = Math.ceil(cells.length / width);

    this.grid = { cells, width, height };
    console.log('[GCal Snake] Grid initialized:', { width, height, cells: cells.length });
  }

  private setupGame() {
    if (!this.grid) return;

    console.log('[GCal Snake] Setting up game with grid:', this.grid.width, 'x', this.grid.height);
    this.renderer = new Renderer(this.grid);
    this.game = new Game(
      this.grid.width,
      this.grid.height,
      (state) => this.onGameUpdate(state),
      (score) => this.onGameOver(score)
    );
    console.log('[GCal Snake] Game and renderer initialized.');
  }

  private setupUI() {
    console.log('[GCal Snake] Setting up UI...');
    this.ui = new UI(
      () => this.startGame(),
      () => this.pauseGame(),
      () => this.resetGame(),
      (speed) => this.setSpeed(speed)
    );
    console.log('[GCal Snake] UI initialized.');
  }

  private setupInput() {
    console.log('[GCal Snake] Setting up input handlers...');
    document.addEventListener('keydown', (e) => {
      if (!this.game) return;

      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          this.game.changeDirection(Direction.Up);
          break;
        case 'ArrowDown':
          e.preventDefault();
          this.game.changeDirection(Direction.Down);
          break;
        case 'ArrowLeft':
          e.preventDefault();
          this.game.changeDirection(Direction.Left);
          break;
        case 'ArrowRight':
          e.preventDefault();
          this.game.changeDirection(Direction.Right);
          break;
      }
    });
    console.log('[GCal Snake] Input handlers set up.');
  }

  private startGame() {
    if (this.game) {
      this.game.start();
      this.startLoop();
    }
  }

  private pauseGame() {
    if (this.game) {
      this.game.pause();
      this.stopLoop();
    }
  }

  private resetGame() {
    if (this.game) {
      this.game.reset();
      this.stopLoop();
      this.renderer?.clear();
    }
  }

  private setSpeed(speed: number) {
    if (this.game) {
      this.game.setSpeed(speed);
      this.saveSettings();
      if (this.game.getState().running) {
        this.startLoop();
      }
    }
  }

  private startLoop() {
    this.stopLoop();
    const state = this.game?.getState();
    if (state) {
      this.gameLoop = window.setInterval(() => {
        this.game?.update();
      }, state.intervalMs);
    }
  }

  toggleUI() {
    if (this.ui) {
      // Hide UI
      this.ui.destroy();
      this.ui = null;
      // Pause game and clear rendering
      if (this.game) {
        this.game.pause();
        this.stopLoop();
        this.renderer?.clear();
      }
    } else {
      // Show UI
      this.setupUI();
    }
  }

  private stopLoop() {
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
    }
  }

  private onGameUpdate(state: GameState) {
    if (this.renderer) {
      this.renderer.renderSnake(state.snake);
      this.renderer.renderApple(state.apple);
    }
    if (this.ui) {
      this.ui.updateScore(state.score);
    }
  }

  private onGameOver(score: number) {
    this.stopLoop();
    if (score > this.highScore) {
      this.highScore = score;
      this.saveSettings();
    }
    alert(`Game Over! Score: ${score}. High Score: ${this.highScore}`);
  }

  private async loadSettings() {
    console.log('[GCal Snake] Loading settings...');
    try {
      const result = await chrome.storage.local.get(['highScore', 'speed']);
      this.highScore = result.highScore || 0;
      console.log('[GCal Snake] Settings loaded:', { highScore: this.highScore, speed: result.speed });
    } catch (error) {
      console.error('[GCal Snake] Error loading settings:', error);
    }
    // Speed will be set when game is created
  }

  private async saveSettings() {
    const state = this.game?.getState();
    await chrome.storage.local.set({
      highScore: this.highScore,
      speed: state?.intervalMs || 250
    });
  }
}

// Message listener for toggle
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'toggle' && globalThis.gcalSnakeInstance) {
    globalThis.gcalSnakeInstance.toggleUI();
    sendResponse(true);
  }
});

// Initialize when DOM is ready
console.log('[GCal Snake] Content script loaded.');
if (!globalThis.gcalSnakeInitialized) {
  globalThis.gcalSnakeInitialized = true;

  if (document.readyState === 'loading') {
    console.log('[GCal Snake] Waiting for DOMContentLoaded...');
    document.addEventListener('DOMContentLoaded', () => {
      console.log('[GCal Snake] DOMContentLoaded fired, initializing...');
      new GCalSnake();
    });
  } else {
    console.log('[GCal Snake] DOM already ready, initializing...');
    new GCalSnake();
  }
} else {
  console.log('[GCal Snake] Already initialized, skipping.');
}