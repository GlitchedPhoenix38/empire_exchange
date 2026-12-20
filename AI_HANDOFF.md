# Empire Exchange · V2.1

Read [AGENTS.md](AGENTS.md), [CURRENT_PROGRESS.md](CURRENT_PROGRESS.md) and [CONTINUE_PROMPT.md](CONTINUE_PROMPT.md). Check the latest commit on [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) before editing. Preserve original references and saves. Keep main and deployment untouched.

## Next task

V2.2 · Add workstations, equipment and furnishings. Check purchase totals, route safety, free moves, old planter saves and the compact touch layout. Keep private preview deferred.

## V2.1 · 2026-12-20 · Planter placement on laptop and phone

Expanded the office test to reload the saved planter, move it to a different tile, cancel and reopen the original position before returning to trading. Added an optional low graphics mode to browser QA and documented touch, keyboard and non-musical audio requirements. The runtime and save format are unchanged from the partial checkpoint.

31 Node tests and standalone and CrazyGames production builds passed. Chromium with software WebGL passed the office workflow on 1100×675 mouse/keyboard and 667×375 emulated touch. The planter stayed at F5, 90° after cancelling a move to G4. Checked the toolbar at 360×740, 1024×768 and 640×320. The five-layout smoke test, standalone and simulated portal trading with and without recovery, nested handoff and official SDK localhost save, mute and failure checks passed. Used low graphics and device scales 0.4–0.5. No upload, private preview or hardware testing.

Files · AGENTS.md, AI_HANDOFF.md, CHANGELOG.md, CURRENT_PROGRESS.md, KNOWN_ISSUES.md, README.md, ROADMAP.md, TESTING.md, qa/browser.mjs, qa/office.mjs. No files removed.

## Outstanding checks

Live CrazyGames preview, account transfer, real cross-device sync, physical phones, Safari and Windows launcher are unverified. Web Locks serialize supported browser writes. Simultaneous writes elsewhere can still race. Vite warns that the main JS chunk exceeds 500 kB. Performance on low-end hardware remains unmeasured. No city, staff or campaign yet. V1.9 external exit checks are deferred by owner instruction. Keep testing locally, with GitHub as the sole delivery destination.
