# Start here · Empire Exchange V1.2

**Current working branch** · [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) in GlitchedPhoenix38/empire_exchange. Check [latest handoff](https://github.com/GlitchedPhoenix38/empire_exchange/blob/develop/AI_HANDOFF.md) and recent commits. Read [AGENTS.md](AGENTS.md) before editing. V0.0 baseline is b7b007f. Resolve the current SHA from GitHub or git log. Continue existing code, maintaining the handoff and changelog in every version commit.

## Next task · V1.3 · Compute candle extrema, selectable intervals and marked position values.

## V1.2 · 2026-12-20 · Custom share orders

Added numeric share entry alongside presets, separate maximum buy and sell sizes and clear affordability feedback. Empty or invalid entries disable both buttons and cannot become a Max order.

Passed 12 tests and production build. At 1050×640 and touch-emulated 844×390 verified zero, empty, fractional and oversized inputs, bought seven shares, sold Max, upgraded and reloaded.

Files · `package-lock.json`, `index.html`, `src/main.ts`, `src/market.ts`, `src/style.css`, `tests/market.mjs`. No files removed.

## Pending and unverified

Local browser progress only. Web Locks serialize writes where supported. Other browsers compare snapshots before writing but simultaneous writes can still race. Real phones, Safari, Windows launcher and CrazyGames preview remain unverified. No city, staff or campaign yet. Vite reports a JavaScript chunk over 500 kB. Terminal wicks still illustrative.

Read [README](README.md) for launch steps, [ROADMAP](ROADMAP.md) for sequencing and [CHANGELOG](CHANGELOG.md) for earlier versions. Keep building on develop, verify GitHub after each push, and update this handoff and history in every checkpoint. Preserve the 24 references and existing saves. No deployment or portal submission.
