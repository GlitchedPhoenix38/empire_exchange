# Start here · Empire Exchange V0.2

**Current working branch** · [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) in GlitchedPhoenix38/empire_exchange. Check [latest handoff](https://github.com/GlitchedPhoenix38/empire_exchange/blob/develop/AI_HANDOFF.md) and recent commits. Read [AGENTS.md](AGENTS.md) before editing. V0.0 baseline is b7b007f. Resolve the current SHA from GitHub or git log. Continue existing code, maintaining the handoff and changelog in every version commit.

## Next task · V0.3 · Improve the character against reference 09. Add articulated limb movement, idle animation, natural turns and clothing and face detail. Then address furniture routing and camera control in V0.4.

## V0.2 · 2026-12-20 · Recoverable local saves

Added a typed local save adapter with a revision envelope, legacy import, previous-good backup and explicit recovery. Older tabs pause on changes. Future saves and failed writes offer session-only play.

Passed npm test (7) and npm run build. Chromium at 1050×640 and emulated touch 844×390 loaded an upgraded V0.1 office, detected another tab, restored a damaged primary by choice and left a future save unchanged.

Files · `package.json`, `package-lock.json`, `index.html`, `tsconfig.json`, `src/main.ts`, `src/style.css`, `src/storage.ts`, `tests/storage.mjs`. No files removed.

## Pending and unverified

Local browser progress only. Web Locks serialize writes where supported. Other browsers compare snapshots before writing but simultaneous writes can still race. Real phones, Safari, Windows launcher and CrazyGames preview remain unverified. No city, staff or campaign yet. Vite reports a JavaScript chunk over 500 kB. The cutaway camera is fixed and direct taps can hit furniture.

Read [README](README.md) for launch steps, [ROADMAP](ROADMAP.md) for sequencing and [CHANGELOG](CHANGELOG.md) for earlier versions. Keep building on develop, verify GitHub after each push, and update this handoff and history in every checkpoint. Preserve the 24 references and existing saves. No deployment or portal submission.
