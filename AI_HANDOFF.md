# Empire Exchange · V1.6

Read [AGENTS.md](AGENTS.md), [CURRENT_PROGRESS.md](CURRENT_PROGRESS.md) and [CONTINUE_PROMPT.md](CONTINUE_PROMPT.md). Check the latest commit on [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) before editing. Preserve original references and saves. Keep main and deployment untouched.

## Next task

V1.7 · Replace the emergency grant with a free recovery contract. Verify zero liquidity, losses, repeated input, save/resume and opening progression under different market conditions.

## V1.6 · 2026-12-20 · Skippable first trade guide

The highlighted approach button opens the computer automatically for new players. The guide follows actual trades and offers a one-share selection if an order cannot execute. Players can skip from either view, resume from Pause and finish at the monitor without repeating a reward. Migrated existing traders with guidance off.

19 tests and production build passed. Chromium low graphics at 0.45 scale checked office skip, saved flag, pause and resume, desk routing, buy, sell, skip at the desk, history and upgrade with desktop and emulated touch. Width checked at 360×740, 1024×768 and 800×450. The separate fixed V1.5 build passed the earlier tablet reload, balance and pause checks.

Files · AI_HANDOFF.md, ARCHITECTURE.md, CHANGELOG.md, CURRENT_PROGRESS.md, GAME_DESIGN.md, KNOWN_ISSUES.md, README.md, ROADMAP.md, TESTING.md, index.html, qa/trading.mjs, src/main.ts, src/market.ts, src/style.css, tests/market.mjs. No files removed.

## Outstanding checks

Local browser progress only. Web Locks serialize writes where supported. Other browsers compare snapshots before writing but simultaneous writes can still race. Real phones, Safari, Windows launcher and CrazyGames preview remain unverified. No city, staff or campaign yet. Vite reports a JavaScript chunk over 500 kB. The tiny in-room screen is a stylized preview of the price series.
