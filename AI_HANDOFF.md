# Empire Exchange · V2.1 partial

Read [AGENTS.md](AGENTS.md), [CURRENT_PROGRESS.md](CURRENT_PROGRESS.md) and [CONTINUE_PROMPT.md](CONTINUE_PROMPT.md). Check the latest commit on [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) before editing. Preserve original references and saves. Keep main and deployment untouched.

## Next task

Finish V2.1 by rendering the starter planter, wiring preview, rotate, cancel, confirm and movement collisions, then test mouse, touch and restored placement.

## V2.1 partial · 2026-12-20 · Placement validation and routing

Added two-cell footprints, orientation and aisle checks, optional placement collision in navigation and market format 6 with an empty default layout. No placement buttons yet.

31 tests and standalone build passed. Checked all 192 anchor and rotation combinations for desk access on accepted plans. Verified blocked areas, rotation, malformed layouts and migration. Browser checks pending placement UI.

Files · AI_HANDOFF.md, CHANGELOG.md, CURRENT_PROGRESS.md, KNOWN_ISSUES.md, ROADMAP.md, TESTING.md, src/market.ts, src/navigation.ts, tests/placement.mjs. No files removed.

## Outstanding checks

Live CrazyGames preview, account transfer, real cross-device sync, physical phones, Safari and Windows launcher are unverified. Web Locks serialize supported browser writes. Simultaneous writes elsewhere can still race. Vite warns that the main JS chunk exceeds 500 kB. Performance on low-end hardware remains unmeasured. No city, staff or campaign yet. V1.9 external exit checks are deferred by owner instruction. Keep testing locally, with GitHub as the sole delivery destination.
