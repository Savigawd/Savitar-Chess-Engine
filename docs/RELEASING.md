# Release checklist

1. Verify the license and intended visibility: original software is GPL-3.0-only; original project branding has separate terms in BRANDING.md.
2. Run `npm ci --ignore-scripts`, `npm run setup`, `npm run verify`, and `npm test`. Test an independent practice game and a verified completed game on a clean Chrome profile, including username configuration.
3. Review the privacy notice and ensure that the release notes and manifest/package versions agree.
4. Commit the intended changes and push them to the repository. Review the commit history for personal information or secrets before making it public.
5. Create a GitHub draft release targeting the exact commit with tag matching the manifest version and a title matching the release. Attach the source ZIP and copy the release notes from this repository.
6. Publish the release only after testing it and confirming the intended audience. If the repository is made public, all reachable source history and published releases become publicly available.

For repository branding, set the About description and topics and upload `docs/images/social-preview.png` under repository Settings > General > Social preview.

The source ZIP excludes `node_modules`, generated engine files, backups and Git metadata. The setup downloads pinned third-party packages from npm. If distributing a self-contained extension containing Stockfish binaries later (including a Chrome Web Store ZIP), review GPL obligations and provide corresponding source for the exact engine build. Do not assume a source-download URL for a different version satisfies that requirement.

A Chrome Web Store listing is a separate release process requiring the developer dashboard, a valid extension ZIP, store assets, privacy declarations, and review. The current GitHub source package is not that store ZIP.
