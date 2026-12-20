# Empire Exchange · V1.8 partial

Read [AGENTS.md](AGENTS.md), [CURRENT_PROGRESS.md](CURRENT_PROGRESS.md) and [CONTINUE_PROMPT.md](CONTINUE_PROMPT.md). Check the latest commit on [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) before editing. Preserve original references and saves. Keep main and deployment untouched.

## Next task

Last complete milestone is V1.7. Finish V1.8 by connecting the adapter before startup in a separate portal build. Test desktop and touch, lifecycle and recovery without sending a build to the portal.

## V1.8 partial · 2026-12-20 · CrazyGames save adapter

Added a typed adapter for the CrazyGames v3 Data, Game and User APIs. It waits for initialization, blocks stale writes on account transitions and tracks platform mute. Runtime still uses browser storage.

25 tests and standalone build passed. A local SDK double covered two clients, legacy migration, account change, gameplay signals, muted audio setting, disabled Data, quota failure, initialization timeout and network loss. No live SDK or layout changes at this checkpoint.

Files · AI_HANDOFF.md, CHANGELOG.md, CURRENT_PROGRESS.md, KNOWN_ISSUES.md, ROADMAP.md, TESTING.md, src/platform.ts, src/storage.ts, tests/platform.mjs. No files removed.

## Outstanding checks

Local browser progress only. Web Locks serialize writes where supported. Other browsers compare snapshots before writing but simultaneous writes can still race. Real phones, Safari, Windows launcher and CrazyGames preview remain unverified. No city, staff or campaign yet. Vite reports a JavaScript chunk over 500 kB. The tiny in-room screen is a stylized preview of the price series.
