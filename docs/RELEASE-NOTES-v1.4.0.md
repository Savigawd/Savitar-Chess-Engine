# Savitar v1.4.0 - Voice moves and creator support

## What's new

- Replaced the old social icons with [Savigawd.com](https://savigawd.com/) and [Support on Patreon](https://www.patreon.com/cw/Savigawd).
- Added opt-in English microphone input and typed move commands to the independent practice board. Say "knight takes c4", "e2 to e4", or "castle kingside"; only uniquely identified legal moves are accepted.
- Added a shortcut to Chess.com's official live voice-control guide. For live games, enable native voice control on Chess.com and hold Space to speak your own move. Savitar does not submit moves or provide engine advice during ongoing games.
- Preserved the Studio design, Stockfish 19 analysis, move feedback, full-game review and both themes.
- Updated the documentation and privacy notice: Chrome's speech service may process audio online; Savitar does not store recordings. Typed commands work offline.

## Installation

Download the attached public-source ZIP and extract it to a permanent folder. Run Setup-Savitar.cmd (or follow the npm setup instructions in the README). In Chrome, open chrome://extensions, enable Developer mode, choose Load unpacked, and select the extension folder. For an existing unpacked installation, update the source files and reload the extension.

This is a source release, not a Chrome Web Store package. Stockfish and chess.js are restored locally by setup.

## Validation

Legal move matching, captures, ambiguity, castling, promotion, en passant, typing and simulated speech events were tested, including permission denial and cancellation. Actual audio recognition requires the user's microphone, browser permission and a supported speech service. No new manifest permissions were added.
