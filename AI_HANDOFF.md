# Empire Exchange · V2.0 partial

Read [AGENTS.md](AGENTS.md), [CURRENT_PROGRESS.md](CURRENT_PROGRESS.md) and [CONTINUE_PROMPT.md](CONTINUE_PROMPT.md). Check the latest commit on [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) before editing. Preserve original references and saves. Keep main and deployment untouched.

## Next task

Verify revised framing on desktop and mobile, then finish V2.0. Placement, rotation and cancellation belong to V2.1. Keep V1.9 private preview deferred.

## V2.0 partial · 2026-12-20 · 3D office plan and tile picking

Added an overhead planning camera, Office control, 48 selectable tiles and a live floor inspector. The market continues while the player is stationary. Reframed the camera after spotting a toolbar overlap.

28 tests and standalone production build passed. Initial Chromium runs at 1100×675 and touch-emulated 667×375 entered the plan, selected a cell, exited and reached trading. The front row touched the bottom controls. Adjusted camera pitch and zoom to reserve space. Repeat visual check running.

Files · AI_HANDOFF.md, CHANGELOG.md, CURRENT_PROGRESS.md, GAME_DESIGN.md, KNOWN_ISSUES.md, ROADMAP.md, TESTING.md, index.html, qa/office.mjs, src/main.ts, src/navigation.ts, src/office.ts, src/style.css, tests/navigation.mjs. No files removed.

## Outstanding checks

Live CrazyGames preview, account transfer, real cross-device sync, physical phones, Safari and Windows launcher are unverified. Web Locks serialize supported browser writes. Simultaneous writes elsewhere can still race. Vite warns that the main JS chunk exceeds 500 kB. Performance on low-end hardware remains unmeasured. No city, staff or campaign yet. V1.9 external exit checks are deferred by owner instruction. Keep testing locally, with GitHub as the sole delivery destination.
