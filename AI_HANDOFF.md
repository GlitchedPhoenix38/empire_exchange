# Start here · Empire Exchange V0.3

**Current working branch** · [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) in GlitchedPhoenix38/empire_exchange. Check [latest handoff](https://github.com/GlitchedPhoenix38/empire_exchange/blob/develop/AI_HANDOFF.md) and recent commits. Read [AGENTS.md](AGENTS.md) before editing. V0.0 baseline is b7b007f. Resolve the current SHA from GitHub or git log. Continue existing code, maintaining the handoff and changelog in every version commit.

## Next task · V0.4 · Add obstacle-aware tap and desk routes plus camera controls and test each input. Preserve the version 2 save envelope.

## V0.3 · 2026-12-20 · Bring the founder to life

Reworked the procedural founder around reference 09 with a swept fringe, detailed eyes, jacket, cuffs and sneakers. Added articulated knees and elbows, blinking, breathing, head turns and distance-driven strides blended into idle. Facing follows actual displacement.

Production build and seven tests passed. Chromium reached and opened the terminal using keys at 1200×700 and emulated joystick input at 844×390.

Files · `package.json`, `package-lock.json`, `src/office.ts`. No files removed.

## Pending and unverified

Local browser progress only. Web Locks serialize writes where supported. Other browsers compare snapshots before writing but simultaneous writes can still race. Real phones, Safari, Windows launcher and CrazyGames preview remain unverified. No city, staff or campaign yet. Vite reports a JavaScript chunk over 500 kB. Camera is fixed. Direct walks can be blocked by furniture.

Read [README](README.md) for launch steps, [ROADMAP](ROADMAP.md) for sequencing and [CHANGELOG](CHANGELOG.md) for earlier versions. Keep building on develop, verify GitHub after each push, and update this handoff and history in every checkpoint. Preserve the 24 references and existing saves. No deployment or portal submission.
