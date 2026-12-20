# Working checkpoint on develop

## V1.4 partial · 2026-12-20 · Supply shock simulation

Added four market phases, eight sector stories and six-move event windows. Market format 3 imports previous positions with no active shock. Added the original continuation prompt and working checkpoint.

15 Node tests and production build passed, including sector isolation, event migration, expiry and phase rotation. System Chromium launcher lacked its binary. Retrying browser checks with a separate headless Chromium and software WebGL 2.

Files · AI_HANDOFF.md, CHANGELOG.md, CONTINUE_PROMPT.md, CURRENT_PROGRESS.md, KNOWN_ISSUES.md, ROADMAP.md, TESTING.md, src/market.ts, tests/market.mjs. No files removed.

## Resume here

Last complete version is V1.3. Finish V1.4 by showing active risk, time remaining and affected holdings at the trading desk. Test desktop and touch layouts, reload during a shock and document the result.

## Risks and outstanding checks

Local browser progress only. Web Locks serialize writes where supported. Other browsers compare snapshots before writing but simultaneous writes can still race. Real phones, Safari, Windows launcher and CrazyGames preview remain unverified. No city, staff or campaign yet. Vite reports a JavaScript chunk over 500 kB. The tiny in-room screen is a stylized preview of the price series.

Use git log and compare the latest tree with the working copy. Follow CONTINUE_PROMPT.md, AGENTS.md, ROADMAP.md and TESTING.md. Each new checkpoint belongs on develop with its tests and handoff.
