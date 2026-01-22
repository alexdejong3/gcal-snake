# GCal Snake

A Chrome extension that lets you play Snake on Google Calendar's month view.

## Installation

1. Clone this repository.
2. Run `npm install` to install dependencies.
3. Run `npm run build` to build the extension.
4. Open Chrome and go to `chrome://extensions/`.
5. Enable "Developer mode".
6. Click "Load unpacked" and select the `dist` folder.

## Packaging for Distribution

To create a zip file for publishing to the Chrome Web Store:

```bash
npm run package
```

This will build the extension and create `gcal-snake.zip` containing the necessary files.

## Usage

1. Navigate to Google Calendar month view.
2. Click the GCal Snake extension icon in the Chrome toolbar.
3. The extension will inject a small control panel in the top-right corner of the calendar.
4. Click "Play" to start the game.
5. Use arrow keys to control the snake.
6. Eat the red apples to grow and increase your score.
6. Avoid hitting walls or yourself.

## Development

- `npm run build`: Build the extension.
- `npm run dev`: Build with watch mode.

## Notes

- The game overlays on the existing calendar grid.
- Only background colors are modified; calendar functionality remains intact.
- Settings and high score are saved locally.

## Troubleshooting

- If the grid is not detected, the extension may need updates for DOM changes in Google Calendar.
- Ensure you're on the month view.