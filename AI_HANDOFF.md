# Start here · Empire Exchange V0.6

**Current working branch** · [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) in GlitchedPhoenix38/empire_exchange. Check [latest handoff](https://github.com/GlitchedPhoenix38/empire_exchange/blob/develop/AI_HANDOFF.md) and recent commits. Read [AGENTS.md](AGENTS.md) before editing. V0.0 baseline is b7b007f. Resolve the current SHA from GitHub or git log. Continue existing code, maintaining the handoff and changelog in every version commit.

## Next task · V0.7 · Compact touch controls and portrait layouts.

## V0.6 · 2026-12-20 · Founder HUD and portfolio

Added opening goal progress, average desk income, desktop shortcuts and a live portfolio. The portfolio itemizes cash, positions, open profit or loss and the second monitor. Players can open trading from anywhere via the portfolio.

Passed 9 tests and production build. Chromium 1050×640 and touch-emulated 844×390 opened the portfolio, routed to the terminal, purchased a share and verified restored holdings after reload. Inspected desktop HUD.

Files · `package.json`, `package-lock.json`, `index.html`, `src/main.ts`, `src/style.css`. No files removed.

## Pending and unverified

Local browser progress only. Web Locks serialize writes where supported. Other browsers compare snapshots before writing but simultaneous writes can still race. Real phones, Safari, Windows launcher and CrazyGames preview remain unverified. No city, staff or campaign yet. Vite reports a JavaScript chunk over 500 kB.

Read [README](README.md) for launch steps, [ROADMAP](ROADMAP.md) for sequencing and [CHANGELOG](CHANGELOG.md) for earlier versions. Keep building on develop, verify GitHub after each push, and update this handoff and history in every checkpoint. Preserve the 24 references and existing saves. No deployment or portal submission.
