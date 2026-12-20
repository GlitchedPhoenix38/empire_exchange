# Working checkpoint on develop

## V1.8 · 2026-12-20 · CrazyGames Data integration

Connected SDK v3 before game startup, protected device and portal saves from cross-writes, added platform mute and gameplay events, and isolated the two builds. Login changes invalidate old writes. Failed loads offer retry or unsaved play.

25 automated tests and both production builds passed. Five portal files total 549,027 bytes excluding the SDK. Chromium at 1100×675 and touch-emulated 667×375 passed simulated portal trading, pause, resume, recovery from zero funds and upgrade checks at 0.45 scale. The official v3 SDK in local mode at 800×450 reported mute, saved a share and restored it on reload. A blocked SDK script offered session play. No portal upload or real account sync test.

Files · .gitignore, AI_HANDOFF.md, ARCHITECTURE.md, CHANGELOG.md, CRAZYGAMES.md, CURRENT_PROGRESS.md, KNOWN_ISSUES.md, README.md, ROADMAP.md, TESTING.md, index.html, package.json, qa/sdk.mjs, qa/trading.mjs, src/boot.ts, src/main.ts, src/preferences.ts, src/style.css. No files removed.

## Resume here

V1.9 · Test trading, liquidation and reload across browser contexts and nested layouts. Record real portal and device exit checks separately. Do not deploy or submit.

## Risks and outstanding checks

Live CrazyGames preview, account transfer, real cross-device sync, physical phones, Safari and Windows launcher are unverified. Web Locks serialize supported browser writes. Simultaneous writes elsewhere can still race. Vite warns that the main JS chunk exceeds 500 kB. Performance on low-end hardware remains unmeasured. No city, staff or campaign yet.

Use git log and compare the latest tree with the working copy. Follow CONTINUE_PROMPT.md, AGENTS.md, ROADMAP.md and TESTING.md. Each new checkpoint belongs on develop with its tests and handoff.
