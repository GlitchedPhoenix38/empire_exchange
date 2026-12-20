# Empire Exchange · V2.4 partial

Read [AGENTS.md](AGENTS.md), [CURRENT_PROGRESS.md](CURRENT_PROGRESS.md) and [CONTINUE_PROMPT.md](CONTINUE_PROMPT.md). Check the latest commit on [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) before editing. Preserve original references and saves. Keep main and deployment untouched.

## V2.4 partial · 2026-12-20 · Staff movement and market cues

Added optional route clearance, approach selection, walking, chair transitions, a standing break and selected-stock and event cues. No save changes. The renderer still shows the V2.3 seated model. Next connect the articulated model in src/office.ts, forward market changes, update lesson seven and verify the rendered paths, moves, reload and touch workflows.

48 Node tests passed including all 62 valid single-workstation layouts. Both builds passed with the existing chunk warning. Browser checks pending. System Chromium is missing its binary. A temporary Chromium 141 executable is available for local verification this session.

Files · src/navigation.ts, src/staffMotion.ts, tests/staffMotion.mjs, CONTINUE_PROMPT.md, AI_HANDOFF.md, CURRENT_PROGRESS.md and CHANGELOG.md. No files removed.

## V2.3 · 2026-12-20 · Recruitment, desk assignment and guided play

Added Team, three illustrated candidates with distinct reports, fee previews, a separate free assignment step and a seated 3D employee who stays with the workstation. Expanded the guide through the $2,000 goal. Explain shows paused lessons, worked examples, error recovery and navigation. Live orders preview cost and sale profit using the execution math. Reading ahead never executes an action. Existing skip choices persist. No new audio, staff walking, wages or automation.

44 Node tests, both production builds and all seven browser scripts passed. Chromium followed the guide from the desk through a pending hire, assignment, moving the workstation, two reloads and trading using mouse, keyboard and emulated touch. Tested portrait 360×740 and laptop 1100×675, plus recruitment resizing to 320×568, 568×320, 667×375 and 800×450. Reviewed all eight chapters and hired Dev at 844×390 and 1366×768 using standard graphics and device scale 1. Genuine V2.2 saves retained all four items, holdings and both guide preferences. A simulated device handoff resumed a pending hire and rejected the stale write. Older code refused to overwrite format 8. The 549 kB chunk warning remains. No hardware, cloud or private preview sign-off.

Files · AI_HANDOFF.md, ASSET_LICENSES.md, CHANGELOG.md, CURRENT_PROGRESS.md, GAME_DESIGN.md, KNOWN_ISSUES.md, README.md, ROADMAP.md, TESTING.md, index.html, qa/team.mjs, src/main.ts, src/market.ts, src/office.ts, src/style.css, src/team.ts, tests/platform.mjs. No files removed.

## Outstanding checks

Live CrazyGames preview, account transfer, real cross-device sync, physical phones, Safari and Windows launcher are unverified. Web Locks serialize supported browser writes. Simultaneous writes elsewhere can still race. Vite warns that the main JS chunk exceeds 500 kB. Performance on low-end hardware remains unmeasured. One staffed desk is available. Payroll, city and campaign remain planned. V1.9 external exit checks are deferred by owner instruction. Keep testing locally, with GitHub as the sole delivery destination.
