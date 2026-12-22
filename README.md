# Savitar Chess Engine

![Savitar Chess](extension/icons/icon128.png)

**Version 1.3.4** | Chrome extension for local chess study

Savitar uses Stockfish 19 in a Chrome side panel for **completed-game review** and an independent practice board. It is not an official Chess.com product and does not assist with moves in ongoing human games.

## Features

- Stockfish evaluation, multiple variations and best-move arrows
- Interactive practice board and completed-game navigation
- Full-game review, estimated accuracy, move-quality counts and critical moments
- Opening recognition, threat detection and move animations
- Optional explanations using a locally running Ollama model

## Installation from source (Windows)

Prerequisites: Chrome, Git, Node.js and npm.

1. Clone or download this repository and open PowerShell in the folder.
2. Run:

   ```powershell
   npm ci
   npm run setup
   ```

3. Open `chrome://extensions`, turn on Developer mode and choose **Load unpacked**.
4. Select the repository's **extension** folder (not its engine folder).
5. Open the Savitar side panel. Choose **Practice board**, or open a completed Chess.com game.

The setup restores pinned engine and chess rules dependencies locally. Large generated files are intentionally excluded from Git.

### Current limitations

- Completed games must be present in the public Chess.com player archives. If the URL does not include a player name, add the correct `username` query parameter (e.g. `?username=YOUR_CHESS_USERNAME` or `&username=YOUR_CHESS_USERNAME` when other query parameters exist). The existing V1.3.4 fallback remains the original developer's Chess.com username.
- Accuracy and move categories are independent engine estimates, not official Chess.com ratings.
- Ollama support is optional, local, and requires permission to reach localhost. No external AI key is required.

## Third-party credits

- [Stockfish.js](https://github.com/nmrugg/stockfish.js) (npm `stockfish@19.0.2`), GPL-3.0 engine; upstream license in `licenses/Stockfish-GPL-3.0.txt`.
- [chess.js](https://github.com/jhlywa/chess.js) (npm `chess.js@1.4.0`), BSD-2-Clause; license in `licenses/chess.js-BSD-2-Clause.txt`.
- [Lichess chess openings](https://github.com/lichess-org/chess-openings), CC0 dataset, version recorded in `extension/openings-data/index.json`.

This repository contains Savitar's source and artwork, not a separately licensed compiled Stockfish distribution. Third-party components keep their own licenses. The developer has not yet chosen a license for Savitar's original code and artwork; review that choice before making the repository public or distributing a packaged extension.
