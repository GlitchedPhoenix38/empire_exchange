# Empire Exchange · V1.5

Read [AGENTS.md](AGENTS.md), [CURRENT_PROGRESS.md](CURRENT_PROGRESS.md) and [CONTINUE_PROMPT.md](CONTINUE_PROMPT.md). Check the latest commit on [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) before editing. Preserve original references and saves. Keep main and deployment untouched.

## Next task

V1.6 · Walk new players through approaching the desk, checking a quote, buying, selling and installing the monitor. Make hints skippable, persist the choice and preserve opening rewards.

## V1.5 · 2026-12-20 · Dividends and trading activity

Added persistent realized profit and dividends, a 40-entry trading history, average cost and remaining basis. Corrected the singular share label and switched partial sales to exact integer allocation. Dividend cash comes out of the closing quote. Older saves retain positions and start new totals at zero.

18 automated tests and production build passed. Covered migration, losses, basis rounding, history limits, ex-dividend valuation and reload. Low graphics Chromium at 1100×675 and emulated 667×375 verified both trade rows, totals, upgrade and width checks, including phone and tablet resizes, at 0.45 device scale. An overlapping build invalidated an older tablet reload run. Repeat reload checks on a fixed build and keep dist unchanged during browser tests.

Files · AI_HANDOFF.md, ARCHITECTURE.md, CHANGELOG.md, CURRENT_PROGRESS.md, ECONOMY.md, KNOWN_ISSUES.md, README.md, ROADMAP.md, TESTING.md, index.html, qa/trading.mjs, src/main.ts, src/market.ts, src/style.css, tests/market.mjs. No files removed.

## Outstanding checks

Local browser progress only. Web Locks serialize writes where supported. Other browsers compare snapshots before writing but simultaneous writes can still race. Real phones, Safari, Windows launcher and CrazyGames preview remain unverified. No city, staff or campaign yet. Vite reports a JavaScript chunk over 500 kB. The tiny in-room screen is a stylized preview of the price series.
