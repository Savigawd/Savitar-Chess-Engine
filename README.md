<p align="center">
  <img src="extension/icons/icon128.png" alt="Savitar icy knight emblem" width="112" height="112" />
</p>

<h1 align="center">Savitar Chess Engine</h1>

<p align="center"><strong>Study the position. Understand the move. Improve your game.</strong></p>
<p align="center">
  A local Stockfish-powered Chrome side panel for completed-game review and independent chess practice.
</p>

<p align="center">
  <img alt="Version 1.4.0" src="https://img.shields.io/badge/version-1.4.0-7C3AED?style=flat-square" />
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

## New in v1.4.0

<table>
  <tr><td align="center"><strong>Voice moves</strong></td><td align="center"><strong>Creator and support</strong></td></tr>
  <tr>
    <td valign="top"><img src="docs/images/voice-moves.png" alt="Practice-board voice and typed commands with a legal move played" width="366" /></td>
    <td valign="top"><img src="docs/images/creator-support.png" alt="Savigawd.com and Support on Patreon links" width="366" /></td>
  </tr>
</table>

The practice board accepts spoken or typed moves; live games use Chess.com's own voice-control feature. The microphone is optional and the voice image shows a typed command for reproducibility.

## Studio preview

**Savitar Studio v1.3.9** introduces a handcrafted maple-and-walnut board, a calmer purple color palette, and a focused analysis workspace.

<table>
  <tr>
    <td align="center"><strong>Light mode</strong></td>
    <td align="center"><strong>Dark mode</strong></td>
  </tr>
  <tr>
    <td align="center" valign="top"><a href="docs/images/studio-light.png"><img src="docs/images/studio-light.png" alt="Savitar Studio light mode with the wooden board and expandable engine lines" width="330" /></a></td>
    <td align="center" valign="top"><a href="docs/images/studio-dark.png"><img src="docs/images/studio-dark.png" alt="Savitar Studio dark mode with the wooden board and expandable engine lines" width="330" /></a></td>
  </tr>
  <tr>
    <td align="center"><strong>Move-by-move game review</strong></td>
    <td align="center"><strong>Full game analysis</strong></td>
  </tr>
  <tr>
    <td align="center" valign="top"><a href="docs/images/studio-game-review.png"><img src="docs/images/studio-game-review.png" alt="Sample completed-game review with a blunder classification, best alternative and position balance" width="330" /></a></td>
    <td align="center" valign="top"><a href="docs/images/studio-summary.png"><img src="docs/images/studio-summary.png" alt="Sample post-game summary showing accuracy, move classifications and critical moments" width="330" /></a></td>
  </tr>
</table>

*Real local Stockfish output, with independent practice and a synthetic completed-game fixture for review screenshots. Engine scores may vary by search depth. SF Pro Display is selected when installed on the device; a system-font fallback is used otherwise.*

[Download the latest release](https://github.com/Savigawd/Savitar-Chess-Engine/releases/latest)

## Features

| Feature | What it does |
| --- | --- |
| **Stockfish 19 analysis** | Local full-strength evaluation, continuous or fixed-depth search, and multiple clickable variations. |
| **Light and dark themes** | Switch instantly between a light interface and a dark purple interface; the selection is saved locally. |
| **Visual board analysis** | Original maple/walnut board, balance-of-power evaluation, move highlights, best-move arrows, quality animations and orientation controls. |
| **Analysis workspace** | Ranked expandable engine lines, insights, and full-game review in focused tabs. |
| **Completed-game review** | Navigate verified archived Chess.com games and inspect the position after each half-move. |
| **Post-game summary** | Accuracy estimates for both sides, Book and move-quality counts, clickable critical moments and best alternatives. |
| **Opening recognition** | Identify familiar opening lines using the built-in and extended opening database. |
| **Threat detection** | Highlight potential static tactical patterns, including hanging pieces, pins and forks. |
| **Savitar coach** | Engine-based observations and optional explanations from a local Ollama model. |
| **Voice moves** | Opt-in microphone or typed chess commands on the independent practice board; link to Chess.com native voice control for live games. |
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

1. Open a completed Chess.com game or its Game Review page, available in the public player archives.
2. Open the Savitar side panel. It verifies that the game is completed before displaying review analysis.
3. Use Previous, Next, Follow game or the move list on Chess.com to navigate archived positions.
4. Expand **Board & engine settings** to choose orientation, search depth, variations and overlay preferences. Click a recommended variation to bring its board position into view.
5. Click **Analyze game** in the Full game analysis section for a post-game summary. Select a move count or critical moment to jump to that position.

If the game URL does not contain a player name, include the correct `username` query parameter. For example, add `?username=YOUR_CHESS_USERNAME` (or `&username=YOUR_CHESS_USERNAME` when other query parameters exist). Or open **Chess.com review account** in the extension and save your own username. This setting stays on your device and can be cleared at any time.

### Voice moves

Open **Practice board** and select **Start mic** to use English speech recognition, or type commands directly. For example: "knight to f3", "e2 to e4", "knight takes c4", "castle kingside", and "e8 promote to knight". Only uniquely identified legal moves are played. Stop the microphone whenever you like; it also stops on mode or tab switches. Chrome may use its online speech service, so microphone use can require internet access and permission. Savitar does not store recordings. Typed commands work offline.

For live and daily games, use [Chess.com’s native voice control](https://support.chess.com/en/articles/12872404-how-do-i-make-moves-using-my-voice). Enable the feature in Chess.com’s Board settings, then hold Space and speak your own move. Savitar does not inject moves or provide live engine analysis.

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

- [Savigawd.com](https://savigawd.com/)
- [Support Savitar on Patreon](https://www.patreon.com/cw/Savigawd)
