# Savitar Studio v1.3.9

## What's new

- **Original maple and walnut board:** local wood-grain styling, polished frame and clear coordinates.
- **Position balance:** white and black king medallions, animated evaluation marker, favored-side label and numerical Stockfish score. This is a visualization of engine evaluation, not a win probability.
- **Move-quality feedback:** celebratory or caution animations on the destination square and move badge. Animation preferences and reduced motion are respected.
- **Analysis workspace:** a featured engine pick, expandable alternatives with clickable SAN moves, and keyboard-accessible Lines, Insights and Review tabs.
- **Refined actions:** a consistent purple primary action and neutral secondary controls, light and dark modes, and a compact header.
- **Typography:** SF Pro Display is preferred when available locally; a system font is used as a fallback. No proprietary font file is redistributed.

## Review and practice

All existing local Stockfish 19 features remain: previous/next navigation, completed-game archive verification, best-move and last-move arrows, opening recognition, classifications, estimated accuracy, whole-game summaries, threat detection, coaching and offline practice. No new permissions or network services were introduced.

## Install

Download the attached source ZIP and extract it to a permanent folder. Run Setup-Savitar.cmd, or run npm.cmd ci --ignore-scripts, npm.cmd run setup and npm.cmd run verify. In Chrome, go to chrome://extensions, enable Developer mode, choose Load unpacked and select the extension folder. Reload existing unpacked installations after updating their source files. This is a source release, not a Chrome Web Store package.

## Validation

The build was exercised with real local chess.js and Stockfish. Light and dark themes, narrow 300-440px layouts, legal practice moves, clickable and expandable variations, keyboard navigation, good/bad-move classification feedback and completed-game review were checked. Synthetic completed-game fixtures were used for reproducible review testing and preview images. Review analysis remains restricted to verified completed games and independent local practice.
