# Working checkpoint on develop

## V2.0 · 2026-12-20 · Elevated office management view

Verified the revised planning camera clears the controls and shows the whole floor on desktop and phone. The previous partial checkpoint contains the camera, ray-picked inspection grid, input handling, tests and design notes. No purchases in this version.

28 tests and the production build passed. Reviewed headless Chromium 1100×675 and emulated 667×375 frames at half device scale. Both selected a tile, exited and reached trading. The toolbar fit 360×740, 1024×768 and 640×320 after resize.

Files · AI_HANDOFF.md, CHANGELOG.md, CURRENT_PROGRESS.md, KNOWN_ISSUES.md, README.md, ROADMAP.md, TESTING.md. No files removed.

## Resume here

V2.1 · Implement a rotatable placement preview with valid and blocked states, cancel, explicit confirmation, collision-aware paths and save migration. Keep external checks from V1.9 deferred.

## Risks and outstanding checks

Live CrazyGames preview, account transfer, real cross-device sync, physical phones, Safari and Windows launcher are unverified. Web Locks serialize supported browser writes. Simultaneous writes elsewhere can still race. Vite warns that the main JS chunk exceeds 500 kB. Performance on low-end hardware remains unmeasured. No city, staff or campaign yet. V1.9 external exit checks are deferred by owner instruction. Keep testing locally, with GitHub as the sole delivery destination.

Use git log and compare the latest tree with the working copy. Follow CONTINUE_PROMPT.md, AGENTS.md, ROADMAP.md and TESTING.md. Each new checkpoint belongs on develop with its tests and handoff.
