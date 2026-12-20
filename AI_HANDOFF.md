# Start here · Empire Exchange V1.1

**Current working branch** · [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) in GlitchedPhoenix38/empire_exchange. Check [latest handoff](https://github.com/GlitchedPhoenix38/empire_exchange/blob/develop/AI_HANDOFF.md) and recent commits. Read [AGENTS.md](AGENTS.md) before editing. V0.0 baseline is b7b007f. Resolve the current SHA from GitHub or git log. Continue existing code, maintaining the handoff and changelog in every version commit.

## Next task · V1.2 · Custom whole-share quantities, order limits and affordability feedback.

## V1.1 · 2026-12-20 · Twelve companies and sector moves

Added nine issuers and four sectors. Stocks share a sector pulse and receive smaller moves when a peer makes news. Save envelope 3 adds nine empty positions to older three-company games, preserving holdings and equipment. Prior clients using envelope 2 recognize the newer envelope as future data.

Passed 11 tests and production build. Migration and neutral-noise sector tests passed. Selected the twelfth company, traded, upgraded and restored the office in Chromium at 1050×640 and touch-emulated 360×740.

Files · `package-lock.json`, `src/main.ts`, `src/market.ts`, `src/style.css`, `tests/market.mjs`, `src/storage.ts`, `tests/storage.mjs`. No files removed.

## Pending and unverified

Local browser progress only. Web Locks serialize writes where supported. Other browsers compare snapshots before writing but simultaneous writes can still race. Real phones, Safari, Windows launcher and CrazyGames preview remain unverified. No city, staff or campaign yet. Vite reports a JavaScript chunk over 500 kB. Chart wicks are illustrative until V1.3.

Read [README](README.md) for launch steps, [ROADMAP](ROADMAP.md) for sequencing and [CHANGELOG](CHANGELOG.md) for earlier versions. Keep building on develop, verify GitHub after each push, and update this handoff and history in every checkpoint. Preserve the 24 references and existing saves. No deployment or portal submission.
