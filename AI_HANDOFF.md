# Start here · Empire Exchange V0.7

**Current working branch** · [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) in GlitchedPhoenix38/empire_exchange. Check [latest handoff](https://github.com/GlitchedPhoenix38/empire_exchange/blob/develop/AI_HANDOFF.md) and recent commits. Read [AGENTS.md](AGENTS.md) before editing. V0.0 baseline is b7b007f. Resolve the current SHA from GitHub or git log. Continue existing code, maintaining the handoff and changelog in every version commit.

## Next task · V0.8 · Add persistent quality and audio options to Pause.

## V0.7 · 2026-12-20 · Compact touch controls

Added a touch sprint toggle, Shift to sprint on keyboards, a collapsible mission panel, larger pause target and space for touch controls on short and narrow screens. Movement and route braking share the same speed.

Passed 9 tests and production build. Chromium touch emulation at 640×320 and 360×740 checked mission folding, sprint toggle, portfolio, movement to desk, purchase and restored holdings. Inspected both layouts. Portrait balance labels need extra room for larger values.

Files · `package.json`, `package-lock.json`, `index.html`, `src/main.ts`, `src/office.ts`, `src/style.css`. No files removed.

## Pending and unverified

Local browser progress only. Web Locks serialize writes where supported. Other browsers compare snapshots before writing but simultaneous writes can still race. Real phones, Safari, Windows launcher and CrazyGames preview remain unverified. No city, staff or campaign yet. Vite reports a JavaScript chunk over 500 kB. Check portrait HUD with larger cash balances.

Read [README](README.md) for launch steps, [ROADMAP](ROADMAP.md) for sequencing and [CHANGELOG](CHANGELOG.md) for earlier versions. Keep building on develop, verify GitHub after each push, and update this handoff and history in every checkpoint. Preserve the 24 references and existing saves. No deployment or portal submission.
