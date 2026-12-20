# Start here · Empire Exchange V0.4

**Current working branch** · [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) in GlitchedPhoenix38/empire_exchange. Check [latest handoff](https://github.com/GlitchedPhoenix38/empire_exchange/blob/develop/AI_HANDOFF.md) and recent commits. Read [AGENTS.md](AGENTS.md) before editing. V0.0 baseline is b7b007f. Resolve the current SHA from GitHub or git log. Continue existing code, maintaining the handoff and changelog in every version commit.

## Next task · V0.5 · Finish starter office lighting, animated props and computer selection.

## V0.4 · 2026-12-20 · Office navigation and camera

Added obstacle-aware tap routes, a desk approach point, follow and overview modes, drag rotation, wheel zoom and camera-relative movement. Corrected overlapping shirt surfaces and added navigation tests.

Passed 9 tests, production build and Chromium at 1050×640 and touch-emulated 844×390. Switched camera, dragged, approached desk, traded, upgraded and reloaded. Checked sampled walkable points for routes to the desk.

Files · `package.json`, `package-lock.json`, `index.html`, `src/main.ts`, `src/office.ts`, `src/style.css`, `src/navigation.ts`, `tests/navigation.mjs`. No files removed.

## Pending and unverified

Local browser progress only. Web Locks serialize writes where supported. Other browsers compare snapshots before writing but simultaneous writes can still race. Real phones, Safari, Windows launcher and CrazyGames preview remain unverified. No city, staff or campaign yet. Vite reports a JavaScript chunk over 500 kB.

Read [README](README.md) for launch steps, [ROADMAP](ROADMAP.md) for sequencing and [CHANGELOG](CHANGELOG.md) for earlier versions. Keep building on develop, verify GitHub after each push, and update this handoff and history in every checkpoint. Preserve the 24 references and existing saves. No deployment or portal submission.
