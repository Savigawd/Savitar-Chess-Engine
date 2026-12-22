# Savitar Chess Engine v1.3.5

First public source release for local chess study.

## Highlights

- Full-strength Stockfish 19 and evaluation bar with multiple clickable variations.
- Review verified completed games or play on an independent practice board.
- Post-game accuracy estimates, move-quality counts and critical moments.
- Configurable Chess.com review account for users other than the developer.
- Opening recognition, threat detection, board arrows and animations.
- Optional local Ollama coaching.
- Icy knight branding and developer links.

## Windows installation

1. Extract the source ZIP to a permanent folder.
2. Install Node.js 20 or newer and npm if not already installed.
3. Double-click `Setup-Savitar.cmd` (internet access required to retrieve pinned dependencies).
4. Open `chrome://extensions`, enable Developer mode and select **Load unpacked**.
5. Choose the extracted **extension** folder. Open the side panel.

The asset is a source package, not a Chrome Web Store installer; Stockfish and chess.js are restored by setup. Savitar software source is GPL-3.0-only; original project branding is covered by the separate terms in BRANDING.md. Third-party licenses are included. Review is limited to verified completed games; accuracy and classification are independent estimates.
