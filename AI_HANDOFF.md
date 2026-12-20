# Empire Exchange · V1.7

Read [AGENTS.md](AGENTS.md), [CURRENT_PROGRESS.md](CURRENT_PROGRESS.md) and [CONTINUE_PROMPT.md](CONTINUE_PROMPT.md). Check the latest commit on [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) before editing. Preserve original references and saves. Keep main and deployment untouched.

## Next task

V1.8 · Add a separate CrazyGames production build. Await SDK initialization before reading progress, isolate guests and accounts from standalone storage, preserve migrations, and test disabled Data and interrupted saves.

## V1.7 · 2026-12-20 · Recovery contracts

Replaced the instant grant with a free playable invoice check. Its live fee accounts for remaining investments, blocks repeat payments for a covered shortfall, and allows an office with zero cash and no shares to trade again.

22 automated tests and production build passed. Tested quiet and adverse markets, fee changes, duplicate input, restored progress and all opening rewards. In low graphics Chromium at 0.45 scale, desktop and emulated touch started at zero, rejected a wrong total, earned funds, traded, viewed activity and installed the monitor. Resized through phone, tablet and iframe widths.

Files · AI_HANDOFF.md, CHANGELOG.md, CURRENT_PROGRESS.md, ECONOMY.md, KNOWN_ISSUES.md, README.md, ROADMAP.md, TESTING.md, index.html, qa/trading.mjs, src/main.ts, src/market.ts, src/style.css, tests/contracts.mjs. No files removed.

## Outstanding checks

Local browser progress only. Web Locks serialize writes where supported. Other browsers compare snapshots before writing but simultaneous writes can still race. Real phones, Safari, Windows launcher and CrazyGames preview remain unverified. No city, staff or campaign yet. Vite reports a JavaScript chunk over 500 kB. The tiny in-room screen is a stylized preview of the price series.
