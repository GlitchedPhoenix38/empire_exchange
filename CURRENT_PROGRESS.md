# Working checkpoint on develop

## V2.0 partial · 2026-12-20 · 3D office plan and tile picking

Added an overhead planning camera, Office control, 48 selectable tiles and a live floor inspector. The market continues while the player is stationary. Reframed the camera after spotting a toolbar overlap.

28 tests and standalone production build passed. Initial Chromium runs at 1100×675 and touch-emulated 667×375 entered the plan, selected a cell, exited and reached trading. The front row touched the bottom controls. Adjusted camera pitch and zoom to reserve space. Repeat visual check running.

Files · AI_HANDOFF.md, CHANGELOG.md, CURRENT_PROGRESS.md, GAME_DESIGN.md, KNOWN_ISSUES.md, ROADMAP.md, TESTING.md, index.html, qa/office.mjs, src/main.ts, src/navigation.ts, src/office.ts, src/style.css, tests/navigation.mjs. No files removed.

## Resume here

Verify revised framing on desktop and mobile, then finish V2.0. Placement, rotation and cancellation belong to V2.1. Keep V1.9 private preview deferred.

## Risks and outstanding checks

Live CrazyGames preview, account transfer, real cross-device sync, physical phones, Safari and Windows launcher are unverified. Web Locks serialize supported browser writes. Simultaneous writes elsewhere can still race. Vite warns that the main JS chunk exceeds 500 kB. Performance on low-end hardware remains unmeasured. No city, staff or campaign yet. V1.9 external exit checks are deferred by owner instruction. Keep testing locally, with GitHub as the sole delivery destination.

Use git log and compare the latest tree with the working copy. Follow CONTINUE_PROMPT.md, AGENTS.md, ROADMAP.md and TESTING.md. Each new checkpoint belongs on develop with its tests and handoff.
