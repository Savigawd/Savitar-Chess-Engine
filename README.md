<p align="center">
  <img src="extension/icons/icon128.png" alt="Savitar icy knight emblem" width="112" height="112" />
</p>

<h1 align="center">Savitar Chess Engine</h1>

<p align="center"><strong>Study the position. Understand the move. Improve your game.</strong></p>
<p align="center">
  A local Stockfish-powered Chrome side panel for completed-game review and independent chess practice.
</p>

<p align="center">
  <img alt="Version 1.3.5" src="https://img.shields.io/badge/version-1.3.5-DCBB72?style=flat-square" />
  <img alt="Chrome Manifest V3" src="https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?style=flat-square" />
  <img alt="Stockfish 19" src="https://img.shields.io/badge/Stockfish-19-B52638?style=flat-square" />
  <img alt="Local engine" src="https://img.shields.io/badge/engine-local-222222?style=flat-square" />
  <a href="LICENSE"><img alt="GPL-3.0" src="https://img.shields.io/badge/license-GPL--3.0-DCBB72?style=flat-square" /></a>
</p>

<p align="center">
  <a href="#installation">Installation</a> &nbsp;·&nbsp;
  <a href="#features">Features</a> &nbsp;·&nbsp;
  <a href="#usage">Usage</a> &nbsp;·&nbsp;
  <a href="#connect-with-the-developer">Contact</a>
</p>

## Preview

<table>
  <tr>
    <td align="center"><strong>Independent practice board</strong></td>
    <td align="center"><strong>Post-game summary</strong></td>
  </tr>
  <tr>
    <td align="center" valign="top"><img src="docs/images/practice.png" alt="Savitar practice board with a Stockfish evaluation, opening name, last-move and best-move arrows" width="350" /></td>
    <td align="center" valign="top"><img src="docs/images/post-game-summary.png" alt="Savitar completed-game report with White and Black accuracy estimates, move counts and critical moments" width="350" /></td>
  </tr>
</table>

*Screenshots captured from V1.3.4 with demonstration positions. Practice evaluation uses Stockfish depth 18; the sample summary uses real depth-12 calculations from an example PGN, not player account data.*

## Features

| Feature | What it does |
| --- | --- |
| **Stockfish 19 analysis** | Local full-strength evaluation, continuous or fixed-depth search, and multiple clickable variations. |
| **Visual board analysis** | Evaluation bar, previous-move highlights, best-move arrows, movement animations and board orientation controls. |
| **Completed-game review** | Navigate verified archived Chess.com games and inspect the position after each half-move. |
| **Post-game summary** | Accuracy estimates for both sides, Book and move-quality counts, clickable critical moments and best alternatives. |
| **Opening recognition** | Identify familiar opening lines using the built-in and extended opening database. |
| **Threat detection** | Highlight potential static tactical patterns, including hanging pieces, pins and forks. |
| **Savitar coach** | Engine-based observations and optional explanations from a local Ollama model. |
| **Independent practice** | Play either side, undo moves, explore variations and replay an engine-recommended move without leaving the side panel. |

## Installation

### Requirements

- Google Chrome with extension side-panel support
- Node.js and npm
- Git (or a downloaded repository ZIP)

### 1. Get the source code

Open PowerShell and run:

```powershell
git clone https://github.com/Savigawd/Savitar-Chess-Engine.git
cd Savitar-Chess-Engine
```

Alternatively, download the versioned source ZIP from [Releases](https://github.com/Savigawd/Savitar-Chess-Engine/releases) when available and extract it to a permanent folder. Private repositories and releases require authorized access.

### 2. Restore dependencies

On Windows, double-click `Setup-Savitar.cmd`. It installs the pinned dependencies and validates the extension files. Or use PowerShell:

```powershell
npm ci --ignore-scripts
npm run setup
npm run verify
```

On Windows, if PowerShell blocks the npm script, use `npm.cmd ci --ignore-scripts`, `npm.cmd run setup` and `npm.cmd run verify` instead.

The setup script restores pinned chess.js and Stockfish files into `extension/`. The large engine binaries and `node_modules/` are deliberately excluded from Git. Stockfish does not need a cloud API or a separately running chess engine.

### 3. Load Savitar into Chrome

1. Visit `chrome://extensions`.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Select the **extension** folder in the cloned repository — not the root folder or the engine folder.
5. Pin Savitar to the toolbar if desired, then click its icon to open the side panel.

## Usage

### Review a completed game

1. Open a completed Chess.com game available in the public player archives.
2. Open the Savitar side panel. It verifies that the game is completed before displaying review analysis.
3. Use Previous, Next, Follow game or the move list on Chess.com to navigate archived positions.
4. Choose a search depth or continuous analysis and explore the recommended variations.
5. Click **Analyze game** in the Full game analysis section for a post-game summary. Select a move count or critical moment to jump to that position.

If the game URL does not contain a player name, include the correct `username` query parameter. For example, add `?username=YOUR_CHESS_USERNAME` (or `&username=YOUR_CHESS_USERNAME` when other query parameters exist). Or open **Chess.com review account** in the extension and save your own username. This setting stays on your device and can be cleared at any time.

### Practice independently

Click **Practice board** in the side-panel header. Move pieces on the local board, inspect Stockfish variations, undo moves or start a new practice game. **Back to review** returns to the game-review screen.

### Optional local AI coach

Run Ollama locally with a compatible text model installed, then select **Connect local Ollama** and grant the requested localhost permission. Choose a model and request an explanation. The engine coach works without Ollama; local AI explanations are optional and should be checked against the board and engine.

## Privacy and fair play

- Stockfish analysis runs inside the extension on your computer.
- Review mode uses public Chess.com archive data and reads the board orientation on the website.
- Practice moves stay on the independent board and are not sent to Chess.com.
- Ollama connections are optional and local.
- Use Savitar for post-game study and independent practice, not assistance during ongoing games against other players.

Savitar is an independent project and is not affiliated with Chess.com. The estimates for accuracy, Brilliant, Great and other move classifications are Savitar's own engine heuristics, not official Chess.com ratings. Archive availability, opening coverage and static threat recognition are not guaranteed for every position.

See [Privacy notice](PRIVACY.md), [changelog](CHANGELOG.md), and [release checklist](docs/RELEASING.md).

## Project structure

```text
Savitar-Chess-Engine/
├── docs/images/       Example screenshots
├── extension/         Chrome extension (Manifest V3)
│   ├── icons/         Savitar brand icon
│   ├── openings-data/ Opening database
│   └── pieces/        Original chess-piece artwork
├── licenses/          Third-party license texts
├── scripts/setup.mjs  Local dependency restoration
├── package.json
└── README.md
```

## Third-party credits

| Component | Version / license |
| --- | --- |
| [Stockfish.js](https://github.com/nmrugg/stockfish.js) | npm `stockfish@19.0.2` · GPL-3.0 engine · [License](licenses/Stockfish-GPL-3.0.txt) |
| [chess.js](https://github.com/jhlywa/chess.js) | npm `chess.js@1.4.0` · BSD-2-Clause · [License](licenses/chess.js-BSD-2-Clause.txt) |
| [Lichess chess openings](https://github.com/lichess-org/chess-openings) | CC0 dataset · [Dataset metadata](extension/openings-data/index.json) |

Savitar's original code and original chess-piece SVGs are licensed under [GPL-3.0-only](LICENSE). The Savitar logo, icons and promotional artwork have [separate branding terms](BRANDING.md). Third-party components retain their own licenses. This source release restores Stockfish from its pinned npm package; a future self-contained binary distribution must provide the corresponding source for the exact engine build.

## Connect with the developer

<p align="center">
  <a href="https://discord.com/users/271775674690174976"><img src="https://img.shields.io/badge/Discord-5865F2?style=for-the-badge&logo=discord&logoColor=white" alt="Discord" /></a>
  <a href="https://www.instagram.com/Savigawd/"><img src="https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white" alt="Instagram" /></a>
  <a href="https://github.com/Savigawd"><img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" /></a>
</p>

<p align="center"><strong>SAVITAR</strong> · Built for chess study.</p>
