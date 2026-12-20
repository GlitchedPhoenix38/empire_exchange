# Start here · Empire Exchange V1.3

**Current working branch** · [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) in GlitchedPhoenix38/empire_exchange. Check [latest handoff](https://github.com/GlitchedPhoenix38/empire_exchange/blob/develop/AI_HANDOFF.md) and recent commits. Read [AGENTS.md](AGENTS.md) before editing. V0.0 baseline is b7b007f. Resolve the current SHA from GitHub or git log. Continue existing code, maintaining the handoff and changelog in every version commit.

## Next task · V1.4 · Timed sector events and market cycles with clear risk information.

## V1.3 · 2026-12-20 · Rolling candlesticks

Replaced terminal chart decorations with open, high, low and close values derived from actual simulated quotes. Select 3, 9 or 18 seconds per candle over the latest 24 moves. Added marked position value to the order section.

Passed 13 tests and production build. Checked extrema, shared boundaries and interval validation. Chromium 1050×640 and emulated 844×390 switched through all three periods, verified 8, 4 and 24 bars, traded, upgraded and reloaded. Inspected short landscape layout.

Files · `package-lock.json`, `index.html`, `src/main.ts`, `src/market.ts`, `src/style.css`, `tests/market.mjs`. No files removed.

## Pending and unverified

Local browser progress only. Web Locks serialize writes where supported. Other browsers compare snapshots before writing but simultaneous writes can still race. Real phones, Safari, Windows launcher and CrazyGames preview remain unverified. No city, staff or campaign yet. Vite reports a JavaScript chunk over 500 kB. The tiny in-room screen is a stylized preview of the price series.

Read [README](README.md) for launch steps, [ROADMAP](ROADMAP.md) for sequencing and [CHANGELOG](CHANGELOG.md) for earlier versions. Keep building on develop, verify GitHub after each push, and update this handoff and history in every checkpoint. Preserve the 24 references and existing saves. No deployment or portal submission.
