# Working checkpoint on develop

## V1.9 partial · 2026-12-20 · Local trading and device handoff QA

Added an embedded two-profile regression for a loss, legacy save migration and recovery. Fixed unchanged saves rotating out the previous distinct backup. Protected newer or independently replaced backups. Owner requested GitHub and local testing only. The private preview exit is still open.

27 automated tests and both production builds passed. A local simulated Data transfer between Chromium profiles at 800×450 desktop and 844×390 emulated touch, both at 0.45 scale, migrated three issuers, preserved a partial sale and basis, recorded a $680 loss across two sales, earned the shortfall and installed the monitor in a nested iframe. Actual cross-device cloud sync and private preview remain unverified.

Files · AI_HANDOFF.md, CHANGELOG.md, CURRENT_PROGRESS.md, KNOWN_ISSUES.md, ROADMAP.md, TESTING.md, qa/handoff.mjs, src/main.ts, src/storage.ts, tests/storage.mjs. No files removed.

## Resume here

V1.9 local checks are complete. Keep the private preview check outstanding under the owner's local-only instruction. Proceed with independent V2.0 elevated management view on develop. Do not mark phase B signed off or upload to CrazyGames.

## Risks and outstanding checks

Live CrazyGames preview, account transfer, real cross-device sync, physical phones, Safari and Windows launcher are unverified. Web Locks serialize supported browser writes. Simultaneous writes elsewhere can still race. Vite warns that the main JS chunk exceeds 500 kB. Performance on low-end hardware remains unmeasured. No city, staff or campaign yet.

Use git log and compare the latest tree with the working copy. Follow CONTINUE_PROMPT.md, AGENTS.md, ROADMAP.md and TESTING.md. Each new checkpoint belongs on develop with its tests and handoff.
