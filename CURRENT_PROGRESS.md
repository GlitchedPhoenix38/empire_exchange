# Working checkpoint on develop

## V2.2 partial · 2026-12-20 · Office purchase rules and routes

Implemented multi-item validation, costs, server earnings, asset valuation, a monitor reserve and format 7 migration. Recovery now counts only liquid funds. The browser still offers just the planter at this checkpoint.

36 Node tests and both production builds passed. Checked chair access, collisions, cancelled quotes, free moves, recovery, income, migration and backup preservation. Browser verification awaits the catalog and models.

Files · AI_HANDOFF.md, ARCHITECTURE.md, CHANGELOG.md, CURRENT_PROGRESS.md, ECONOMY.md, KNOWN_ISSUES.md, ROADMAP.md, TESTING.md, src/market.ts, src/navigation.ts, tests/furnishings.mjs. No files removed.

## Resume here

Connect quotePlacement and placeItem to the Office interface. Render the full layout, update Portfolio and income, and repeat laptop and phone checks. Keep previews on CrazyGames deferred.

## Risks and outstanding checks

Live CrazyGames preview, account transfer, real cross-device sync, physical phones, Safari and Windows launcher are unverified. Web Locks serialize supported browser writes. Simultaneous writes elsewhere can still race. Vite warns that the main JS chunk exceeds 500 kB. Performance on low-end hardware remains unmeasured. No city, staff or campaign yet. V1.9 external exit checks are deferred by owner instruction. Keep testing locally, with GitHub as the sole delivery destination.

Use git log on develop to locate each completed version. Preserve newer saves when testing older code. See CONTINUE_PROMPT.md, AGENTS.md and TESTING.md.
