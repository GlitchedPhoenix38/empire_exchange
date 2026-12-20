# Start here · Empire Exchange V1.0

**Current working branch** · [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) in GlitchedPhoenix38/empire_exchange. Check [latest handoff](https://github.com/GlitchedPhoenix38/empire_exchange/blob/develop/AI_HANDOFF.md) and recent commits. Read [AGENTS.md](AGENTS.md) before editing. V0.0 baseline is b7b007f. Resolve the current SHA from GitHub or git log. Continue existing code, maintaining the handoff and changelog in every version commit.

## Next task · V1.1 · Expand to 12 issuers, introduce shared sector moves and migrate saved positions.

## V1.0 · 2026-12-20 · Interactive trading terminal

Added a scrollable watchlist, desktop trend lines, simulated day counter, recent high and low, selected order symbol, and receipts with unit price and total. Mobile hides the miniature charts to keep order controls readable.

Passed 9 tests, production build and Chromium desktop and emulated touch. Switched to Nova, bought ten, checked the unit price receipt, sold, upgraded and reloaded. Inspected terminal layout.

Files · `package.json`, `package-lock.json`, `index.html`, `src/main.ts`, `src/style.css`. No files removed.

## Pending and unverified

Local browser progress only. Web Locks serialize writes where supported. Other browsers compare snapshots before writing but simultaneous writes can still race. Real phones, Safari, Windows launcher and CrazyGames preview remain unverified. No city, staff or campaign yet. Vite reports a JavaScript chunk over 500 kB. Chart wicks are illustrative until V1.3.

Read [README](README.md) for launch steps, [ROADMAP](ROADMAP.md) for sequencing and [CHANGELOG](CHANGELOG.md) for earlier versions. Keep building on develop, verify GitHub after each push, and update this handoff and history in every checkpoint. Preserve the 24 references and existing saves. No deployment or portal submission.
