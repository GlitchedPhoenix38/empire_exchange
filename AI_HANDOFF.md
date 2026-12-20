# Start here · Empire Exchange V0.5

**Current working branch** · [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) in GlitchedPhoenix38/empire_exchange. Check [latest handoff](https://github.com/GlitchedPhoenix38/empire_exchange/blob/develop/AI_HANDOFF.md) and recent commits. Read [AGENTS.md](AGENTS.md) before editing. V0.0 baseline is b7b007f. Resolve the current SHA from GitHub or git log. Continue existing code, maintaining the handoff and changelog in every version commit.

## Next task · V0.6 · Add desktop progression, income and portfolio shortcuts.

## V0.5 · 2026-12-20 · Live starter office

Both screens show the selected stock’s live price and recent moves. Picking a monitor routes the founder to the computer and opens trading automatically. Added a brass reading lamp, desk notes and a wall clock synchronized to local time.

Initial build caught a malformed chart label. A browser run against stale output timed out. After correcting and rebuilding, 9 tests and production build passed. Repeated direct monitor selection, buy, sale, upgrade and reload on Chromium at 1050×640 and touch-emulated 844×390.

Files · `package.json`, `package-lock.json`, `src/main.ts`, `src/office.ts`. No files removed.

## Pending and unverified

Local browser progress only. Web Locks serialize writes where supported. Other browsers compare snapshots before writing but simultaneous writes can still race. Real phones, Safari, Windows launcher and CrazyGames preview remain unverified. No city, staff or campaign yet. Vite reports a JavaScript chunk over 500 kB.

Read [README](README.md) for launch steps, [ROADMAP](ROADMAP.md) for sequencing and [CHANGELOG](CHANGELOG.md) for earlier versions. Keep building on develop, verify GitHub after each push, and update this handoff and history in every checkpoint. Preserve the 24 references and existing saves. No deployment or portal submission.
