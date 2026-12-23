# Savitar Chess Engine v1.3.8

## What's new

- Sun/moon theme switch with a persisted light or dark theme.
- Savitar's icy-knight emblem next to the compact title.
- Modern purple-accented, board-first layout with colored actions, minimum 13px text and expandable settings.
- Click variations and post-game review moves to bring the board into view.
- Compatibility with completed Chess.com Game Review and Analysis URLs, including move-index and orientation synchronization.

## Scope

Local Stockfish 19 analysis, estimated accuracy, opening recognition, classifications, threats, coach and practice remain available. Chess.com analysis is restricted to verified completed archived games. No new browser permissions or data transmissions are introduced.

## Installation

Extract the source ZIP, use Setup-Savitar.cmd to restore pinned dependencies, and load the extension folder in Chrome. Existing 1.3.7 installations can use the local updater. See README.md for installation and usage.

## Validation

Real chess.js and Stockfish practice analysis was exercised in Chrome. Theme switching, persistence across reloads, both documents, 64 squares, displayed local emblem and narrow 300–440px panels were checked. Review-route parsing and archive verification gates were regression tested.