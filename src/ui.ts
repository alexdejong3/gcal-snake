export class UI {
  private container!: HTMLElement;
  private playButton!: HTMLButtonElement;
  private pauseButton!: HTMLButtonElement;
  private resetButton!: HTMLButtonElement;
  private speedSelect!: HTMLSelectElement;
  private scoreDisplay!: HTMLElement;
  private onPlay: () => void;
  private onPause: () => void;
  private onReset: () => void;
  private onSpeedChange: (speed: number) => void;

  constructor(
    onPlay: () => void,
    onPause: () => void,
    onReset: () => void,
    onSpeedChange: (speed: number) => void
  ) {
    this.onPlay = onPlay;
    this.onPause = onPause;
    this.onReset = onReset;
    this.onSpeedChange = onSpeedChange;
    this.createUI();
  }

  private createUI() {
    this.container = document.createElement('div');
    this.container.id = 'gcal-snake-ui';
    this.container.style.cssText = `
      position: fixed;
      top: 10px;
      right: 10px;
      background: white;
      border: 1px solid #ccc;
      border-radius: 5px;
      padding: 10px;
      z-index: 10000;
      font-family: Arial, sans-serif;
      font-size: 12px;
    `;

    this.scoreDisplay = document.createElement('div');
    this.scoreDisplay.textContent = 'Score: 0';
    this.container.appendChild(this.scoreDisplay);

    this.playButton = document.createElement('button');
    this.playButton.textContent = 'Play';
    this.playButton.onclick = () => this.onPlay();
    this.container.appendChild(this.playButton);

    this.pauseButton = document.createElement('button');
    this.pauseButton.textContent = 'Pause';
    this.pauseButton.onclick = () => this.onPause();
    this.container.appendChild(this.pauseButton);

    this.resetButton = document.createElement('button');
    this.resetButton.textContent = 'Reset';
    this.resetButton.onclick = () => this.onReset();
    this.container.appendChild(this.resetButton);

    this.speedSelect = document.createElement('select');
    [100, 250, 500, 1000].forEach(ms => {
      const option = document.createElement('option');
      option.value = ms.toString();
      option.textContent = `${ms}ms`;
      if (ms === 250) option.selected = true;
      this.speedSelect.appendChild(option);
    });
    this.speedSelect.onchange = () => this.onSpeedChange(parseInt(this.speedSelect.value));
    this.container.appendChild(this.speedSelect);

    document.body.appendChild(this.container);
  }

  updateScore(score: number) {
    this.scoreDisplay.textContent = `Score: ${score}`;
  }

  destroy() {
    if (this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
  }
}