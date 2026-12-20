# Start here · Empire Exchange V0.9

**Current working branch** · [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) in GlitchedPhoenix38/empire_exchange. Check [latest handoff](https://github.com/GlitchedPhoenix38/empire_exchange/blob/develop/AI_HANDOFF.md) and recent commits. Read [AGENTS.md](AGENTS.md) before editing. V0.0 baseline is b7b007f. Resolve the current SHA from GitHub or git log. Continue existing code, maintaining the handoff and changelog in every version commit.

## Next task · V1.0 · Improve terminal stock comparison and order feedback. Physical office QA stays open.

## V0.9 · 2026-12-20 · Office browser regression checks

Added a repeatable desktop and touch smoke test. Compact balances preserve space on phones and Portfolio shows the full amount. Market timing now handles low frame rates separately from movement and discards time away from the tab. Reset interrupted camera drags.

Passed 9 tests, production build and five Chromium layouts (1280×720, 800×450, touch emulation at 667×375, 360×740 with resize and 1024×768). Checked trading, upgrade, reload, billion-dollar balances, overflow and pause. Fixed the QA script’s optional dependency lookup after an initial import failure. Real device sign-off pending.

Files · `package.json`, `package-lock.json`, `src/main.ts`, `src/style.css`, `qa/browser.mjs`. No files removed.

## Pending and unverified

Local browser progress only. Web Locks serialize writes where supported. Other browsers compare snapshots before writing but simultaneous writes can still race. Real phones, Safari, Windows launcher and CrazyGames preview remain unverified. No city, staff or campaign yet. Vite reports a JavaScript chunk over 500 kB.

Read [README](README.md) for launch steps, [ROADMAP](ROADMAP.md) for sequencing and [CHANGELOG](CHANGELOG.md) for earlier versions. Keep building on develop, verify GitHub after each push, and update this handoff and history in every checkpoint. Preserve the 24 references and existing saves. No deployment or portal submission.
