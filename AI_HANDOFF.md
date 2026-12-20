# Empire Exchange · V2.1 partial

Read [AGENTS.md](AGENTS.md), [CURRENT_PROGRESS.md](CURRENT_PROGRESS.md) and [CONTINUE_PROMPT.md](CONTINUE_PROMPT.md). Check the latest commit on [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) before editing. Preserve original references and saves. Keep main and deployment untouched.

## Next task

Finish V2.1 by checking the emulated phone workflow in qa/office.mjs. Verify the placement preview, cancel, saved move and return to trading. Keep deferred portal checks open.

## V2.1 partial · 2026-12-20 · Planter model and input

Added a movable two-tile wooden planter with a live 3D preview. Rotation, cancellation, collision and route validation share the same footprint. A confirmed placement persists in the office. Rejected or cancelled positions leave the save untouched.

31 tests and production build passed. Chromium desktop at 1100×675 verified rotation, cancel, blocked and accepted placement, saved coordinates, move cancellation and trading access. Software WebGL on the touch run is still in progress.

Files · AI_HANDOFF.md, ARCHITECTURE.md, ASSET_LICENSES.md, CHANGELOG.md, CURRENT_PROGRESS.md, TESTING.md, index.html, qa/office.mjs, src/main.ts, src/office.ts, src/style.css. No files removed.

## Outstanding checks

Live CrazyGames preview, account transfer, real cross-device sync, physical phones, Safari and Windows launcher are unverified. Web Locks serialize supported browser writes. Simultaneous writes elsewhere can still race. Vite warns that the main JS chunk exceeds 500 kB. Performance on low-end hardware remains unmeasured. No city, staff or campaign yet. V1.9 external exit checks are deferred by owner instruction. Keep testing locally, with GitHub as the sole delivery destination.
