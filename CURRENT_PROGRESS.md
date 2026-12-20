# Working checkpoint on develop

## V2.1 partial · 2026-12-20 · Planter model and input

Added a movable two-tile wooden planter with a live 3D preview. Rotation, cancellation, collision and route validation share the same footprint. A confirmed placement persists in the office. Rejected or cancelled positions leave the save untouched.

31 tests and production build passed. Chromium desktop at 1100×675 verified rotation, cancel, blocked and accepted placement, saved coordinates, move cancellation and trading access. Software WebGL on the touch run is still in progress.

Files · AI_HANDOFF.md, ARCHITECTURE.md, ASSET_LICENSES.md, CHANGELOG.md, CURRENT_PROGRESS.md, TESTING.md, index.html, qa/office.mjs, src/main.ts, src/office.ts, src/style.css. No files removed.

## Resume here

Finish V2.1 by checking the emulated phone workflow in qa/office.mjs. Verify the placement preview, cancel, saved move and return to trading. Keep deferred portal checks open.

## Risks and outstanding checks

Live CrazyGames preview, account transfer, real cross-device sync, physical phones, Safari and Windows launcher are unverified. Web Locks serialize supported browser writes. Simultaneous writes elsewhere can still race. Vite warns that the main JS chunk exceeds 500 kB. Performance on low-end hardware remains unmeasured. No city, staff or campaign yet. V1.9 external exit checks are deferred by owner instruction. Keep testing locally, with GitHub as the sole delivery destination.

Use git log and compare the latest tree with the working copy. Follow CONTINUE_PROMPT.md, AGENTS.md, ROADMAP.md and TESTING.md. Each new checkpoint belongs on develop with its tests and handoff.
