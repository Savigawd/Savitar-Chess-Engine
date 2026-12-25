# Chrome Web Store listing draft

Status: preparation only; not submitted or approved.

## Name
Savitar Chess Engine

## Short description
Local Stockfish 19 analysis for completed chess game review and independent practice.

## Detailed description
Savitar is an independent chess-study side panel. Review verified completed Chess.com games, explore Stockfish variations, identify openings and review critical moments, or use the independent practice board. Post-game scores and move classifications are estimates, not official Chess.com ratings. Optional coaching can connect to a local Ollama model. Independent practice also supports optional microphone recognition or typed chess commands. Speech recognition may use the browser’s online speech service; Savitar does not store audio.

## Single purpose
Chess study through completed-game analysis and independent local practice.

## Permission explanations
- sidePanel: display the chess-study interface alongside the browser.
- scripting and Chess.com host access: read board orientation on verified completed-game pages, and identify supported game pages through the tab URL.
- api.chess.com: retrieve public completed-game records for the chosen username.
- Optional localhost access: contact the user's local Ollama service for requested coaching explanations.

The extension stores the review username in local extension storage and processes public game archives locally. Review the actual data and privacy declarations against the current Chrome Web Store requirements before submission. See [Privacy notice](../PRIVACY.md).

## Outstanding submission tasks
- Review the GPL-3.0-only software license and separate branding terms, and provide corresponding source for any redistributed engine binary.
- Test the exact self-contained ZIP on a fresh Chrome profile without relying on npm at runtime.
- Register a Chrome Web Store developer account and complete its required listing and privacy fields.
- Capture store-appropriate screenshots and promotional assets, then submit for review.
- Do not claim acceptance, approval, or official Chess.com affiliation.
