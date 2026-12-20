# Working checkpoint on develop

## V1.4 · 2026-12-20 · Market wire and risk reports

Completed market cycles and supply events. The interactive report lists affected firms, live exposure and directional risk. Picking a symbol returns to its chart. Kept close controls visible while scrolling. Added browser coverage for saved events.

15 tests and production build passed. Headless Chromium with low graphics and 0.45 device scale loaded a shock, selected Nova, checked exposure, sold and upgraded at 1100×675 and touch-emulated 667×375, with width checks after resizing to phone, tablet and iframe dimensions. Corrected a test that expected mixed case on an uppercase label. The full-size software renderer timed out, so this is layout and functional coverage only.

Files · AI_HANDOFF.md, ARCHITECTURE.md, CHANGELOG.md, CURRENT_PROGRESS.md, ECONOMY.md, KNOWN_ISSUES.md, README.md, ROADMAP.md, TESTING.md, index.html, qa/trading.mjs, src/main.ts, src/style.css. No files removed.

## Resume here

V1.5 · Keep exact cost basis through partial sales. Add persistent realized profit, a bounded transaction history and daily dividends, with a matching ex-dividend quote adjustment.

## Risks and outstanding checks

Local browser progress only. Web Locks serialize writes where supported. Other browsers compare snapshots before writing but simultaneous writes can still race. Real phones, Safari, Windows launcher and CrazyGames preview remain unverified. No city, staff or campaign yet. Vite reports a JavaScript chunk over 500 kB. The tiny in-room screen is a stylized preview of the price series.

Use git log and compare the latest tree with the working copy. Follow CONTINUE_PROMPT.md, AGENTS.md, ROADMAP.md and TESTING.md. Each new checkpoint belongs on develop with its tests and handoff.
