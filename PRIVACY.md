# Savitar Chess Engine - Privacy notice

Applies to version 1.4.0 and the current source repository.

## Data used

- **Appearance:** The selected light or dark theme is stored locally in the extension. No theme information is sent to a server.

- **Review account:** The username you enter is stored locally in extension storage on your device (localStorage). You can clear it by saving an empty username, or by removing the extension. A username in a completed-game URL takes priority.
- **Active tab:** Review mode checks the active tab URL for supported Chess.com game pages. It uses the game ID, optional username and move parameter to locate and follow a completed game. It reads board-orientation information on a verified game page.
- **Public game archives:** The extension sends requests to Chess.com's public API for the chosen player and imports completed game records (PGNs, names and ratings, when present). Game positions, review results and engine evaluations are kept in the active extension session; they are not uploaded to a Savitar server.
- **Practice:** The independent practice board and Stockfish analysis run locally. Practice moves are not submitted to Chess.com.
- **Optional Ollama coach:** If you request localhost permission and use this feature, the extension contacts your Ollama service at `http://127.0.0.1:11434`. The selected model receives position data, engine lines, move classifications and tactical observations for the requested explanation. Savitar does not send this data to a developer-hosted AI service. Your own Ollama configuration and models may have their own behavior.
- **Optional voice commands:** The practice microphone starts only after the user clicks Start mic and grants any browser permission. Chrome’s speech recognition service may transmit audio to its provider; this is not offline speech recognition. Savitar does not store audio or transcripts outside the active panel, or send them to a Savitar server. Stop mic, switch modes/tabs, or close the panel to stop recognition. Typed moves require no microphone.
- **External links:** Creator and support links open Savigawd.com and Patreon. The live voice guide opens Chess.com Help. These services have their own privacy practices.

## Sharing, retention and controls

Savitar contains no developer analytics, ad trackers, remote telemetry or developer-hosted database. The Chess.com public API, npm (during installation) and the external sites are independent services with their own logging and privacy practices. The review username can be removed from the local account setting; the local AI origin permission can be revoked in Chrome's extension settings. Uninstalling removes the extension's local storage. Closing the panel ends the in-memory analysis session.

## Contact

Questions or reports can be sent to the developer through [Savigawd.com](https://savigawd.com/). Do not include private game data, account secrets or passwords in public issue reports.

Savitar is designed for completed-game study and independent practice, and is not an official Chess.com product.
