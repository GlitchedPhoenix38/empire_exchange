# Start here · Empire Exchange V0.8

**Current working branch** · [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) in GlitchedPhoenix38/empire_exchange. Check [latest handoff](https://github.com/GlitchedPhoenix38/empire_exchange/blob/develop/AI_HANDOFF.md) and recent commits. Read [AGENTS.md](AGENTS.md) before editing. V0.0 baseline is b7b007f. Resolve the current SHA from GitHub or git log. Continue existing code, maintaining the handoff and changelog in every version commit.

## Next task · V0.9 · Device matrix, large balances, rotation and timing fixes.

## V0.8 · 2026-12-20 · Sound and graphics settings

Added on-device preferences, optional synthesized button clicks and a lower graphics mode with capped resolution, shadows off and simplified lighting. Progress and preferences use separate keys.

Passed 9 tests and production build. Chromium at 1050×640 and emulated touch 844×390 checked pause across a market interval, settings persistence through reload and a purchase with low graphics and effects muted. Audio playback was not assessed by ear.

Files · `package.json`, `package-lock.json`, `index.html`, `src/main.ts`, `src/office.ts`, `src/style.css`, `src/preferences.ts`. No files removed.

## Pending and unverified

Local browser progress only. Web Locks serialize writes where supported. Other browsers compare snapshots before writing but simultaneous writes can still race. Real phones, Safari, Windows launcher and CrazyGames preview remain unverified. No city, staff or campaign yet. Vite reports a JavaScript chunk over 500 kB. Portrait labels need extra space for larger balances.

Read [README](README.md) for launch steps, [ROADMAP](ROADMAP.md) for sequencing and [CHANGELOG](CHANGELOG.md) for earlier versions. Keep building on develop, verify GitHub after each push, and update this handoff and history in every checkpoint. Preserve the 24 references and existing saves. No deployment or portal submission.
