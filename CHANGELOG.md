# Change history

## V2.9 partial - 2026-12-28 - Placement diagnostics

Reference 20 shows a construction grid and a selected-object placement panel. The existing design already had real pricing, rotation, preview tint and confirmation, but every geometry rejection said the same generic message and only the anchor tile was shown. Both footprint tiles now appear in the live selected-object label, with the rotated endpoint or outside-room indication. The preview reports the actual failed existing rule: reserved or occupied tile, room boundary, entrance/founder/chair clearance or blocked desk aisle. The validation function returns a reason and save validation retains its boolean wrapper. The purchase uses the same result; cash and monitor-reserve checks remain unchanged. No new economy, capacity, rendering, assets, save format or controls. No removals.

70 Node tests and both TypeScript production builds passed. An isolated differential diagnostic against the exact previous develop navigation implementation matched all 214,272 single-item and two-item fixtures (including three single-item founder states). Actual Chrome software-WebGL office QA passed at desktop 1100x675 and emulated touch 667x375, including the blocked placement message and disabled confirmation, rotation with both tiles named, keyboard/touch, cancellation, purchase, relocation, restored layout and trading. The active preview and Place action fit at 320x568, 360x740, 1024x768, 640x320 and 568x320 through four rotations with a disposable save. Inspected desktop and landscape blocked screens and portrait valid workstation screen. Repeated team/tutorial/hire/assignment/reload/trading at 1100x675 and 360x740; trading order preview at 1100x675 and 667x375 passed. No actual phone/human usability, hardware timing or portal tests; no deployment. V2.9 stays partial.

Files: src/navigation.ts, src/main.ts, src/market.ts, tests/placement.mjs, tests/furnishings.mjs, qa/office.mjs and documentation. Next: physical touch and actual-player first session checks, then representative device memory/frame pacing before advancing the milestone.


## V2.9 partial — 2026-12-28 — Recruitment budget preview

Reference 21 inspires selected candidate details and a dedicated budget row, but not its placeholder department counts, skill percentages or unsupported training buttons. Candidate selection now previews cash remaining after hiring, the real first-shift wage, net sales after wage at full morale (10 ticks) and the cash needed for the first wage. A hire can be affordable while its optional first shift is not; the quote uses the same hireIssue and shiftQuote rules including the monitor reserve. A blocked hire shows unavailable cash and the existing reason; no staff seat is invented. Selection is read-only; assignment remains explicit. The panel hides the preview once hired, and the existing paid-shift/research tabs remain authoritative. No economy or save-format changes, asset/audio changes or packages.

68 Node tests passed; two new tests check non-mutation, actual hire and first-shift equivalence and the reserve/affordability distinction. Both TypeScript production builds passed. Actual isolated Chrome software-WebGL hands-on tutorial and hire/assignment/reload/workstation-move/trading passed at 1100×675 desktop and 360×740 touch, with candidate selection by keyboard and touch. Initial 568×320 layout exposed an off-screen Hire action; compact horizontal details were corrected and the final checks passed at 320×568, 568×320, 667×375 and 800×450. Desktop and portrait/landscape screenshots inspected. Separate payroll, research, auto-break, cancellation and reload regression passed at 1100×675, 568×320 and 360×740; trading preview/regression passed at 1100×675 and 667×375 touch. Actual phone/user acceptance, wider sustained device testing and V2.9 completion remain pending. No portal, publication or real saves.

Files: src/staff.ts, src/team.ts, index.html, src/style.css, tests/staff.mjs, qa/team.mjs and documentation. No removals. Next assess first-session playability and physical touch/low-memory devices before V3.0.


## V2.9 partial — 2026-12-28 — Executable trading order ticket

The supplied reference 19 depicts a dedicated order-execution column. The previous screen showed one ambiguous quantity estimate, particularly in Max mode. The new compact buy/sell cards display the actual executable share count, gross quote, cash after order (including tutorial reward when applicable) and realized sale P/L. Invalid/insufficient orders show an unavailable state, with no newly invented economy data. The read-only preview and trade execution share validation and integer basis allocation; no save-format or economy changes. The desktop cards sit side by side on shorter displays, while the portrait layout scrolls with large retained Buy/Sell targets. No artwork, audio, packages or external media added.

66 Node tests passed (including preview nonmutation, execution equivalence and rejection), TypeScript and both production builds passed. Actual isolated Chrome software-WebGL trading flow at 1100×675 desktop and 667×375 touch, including resized 360×740, 1024×768 and 800×450: invalid and oversized amounts, Max, keyboard navigation, buy/sell preview, guide, report, trade history and installation passed. Real desktop and portrait screenshots inspected. Repeated both desktop and touch trading paths using the locally simulated CrazyGames SDK and verified save isolation. Test-only fixtures, no actual player saves or portal traffic. The native RTX diagnostic from previous checkpoint remains valid for that exact checkpoint: 180 seconds total; 45.9–55.2% lower draw calls, equal triangles, no measured FPS gain at apparent scheduler cap. V2.9 remains partial pending actual device/user acceptance, not another milestone or a performance sign-off. No public deployment.

Files: index.html, src/main.ts, src/market.ts, src/style.css, tests/market.mjs, qa/trading.mjs; docs. No removals. Next verify actual-person touch portrait and landscape flow, sustained device memory/frame pacing and first-session clarity before V3.0.


Newest first. Each entry represents a repository milestone. The earlier local 2D experiment is outside this history.

## V2.9 partial · 2026-12-28 · Founder render submission reduction

The fixed furnished rooms were already batched, but the founder's rigid facial, clothing, shoe and limb details still issued independent mesh draws. Added joint-local batching only for the existing founder: the rigid face, each blinking eye, each calf, each arm and the non-articulated jacket pieces share one indexed geometry per original pivot. All original transforms, indexed triangles, lighting parameters, colors, independent animated joints and hit/route logic remain unchanged. This is a presentation-only change with no save schema, economy, asset or audio changes.

At the same fixed 1280×720 software SwiftShader / 0.45-scale fixture as baseline 66261d0, fresh-office draws dropped 68→20, fully furnished low-quality draws 106→58, and fully furnished standard (shadow) draws 209→113. Triangle submissions remained exactly equal before and after in ten idle/walk/blink/camera/shadow captures. Six screenshots were pixel-identical; the remaining four had only 4–7 differing pixels out of 186,624 with maximum channel delta 13, consistent with raster rounding. Live observed ARRAY_BUFFER / ELEMENT_ARRAY_BUFFER allocation counts dropped 249→85 (fresh) and 378→214 (company); requested geometry bytes grew by 163,080 (4,413,684→4,576,764 fresh; 7,662,852→7,825,932 company) from explicit colored/indexed vertices. This is a documented dispatch-versus-buffer-size tradeoff, not a measurement of driver VRAM or JS heap.

64 Node tests and both builds passed. The fixed-pose comparator passed all ten poses. Repeated the full self-funded company browser QA on all three layouts; office placement, movement/cancel/reload passed at 1100×675 and emulated 667×375; staff motion, signals, pause, rotation and reload passed at 1366×768, emulated 844×390 and 320×568. Short real-time software samples on the same scale afterward were 36.2 callbacks/s fresh desktop (previous 36.4), 26.3–29.0 furnished desktop (previous 26.1–27.5), 39.8–41.2 portrait (previous 38.2–41.3), and 39.3–43.0 landscape (previous 36.2–39.2). These mixed, instrumented short samples under concurrent workstation load do not establish an FPS speedup or hardware performance target. The deterministic draw-dispatch reduction is the verified benefit.

V2.9 remains partial. The next check is representative native-scale sustained movement/frame pacing, memory and actual-device/browser performance in a controlled low-load window, not another speculative optimization or V3.0. No deployment, real save access, cloud or private preview.

Files · src/office.ts, qa/founder-render.mjs, qa/compare-founder.py, AI_HANDOFF.md, CURRENT_PROGRESS.md, CHANGELOG.md, ROADMAP.md, ARCHITECTURE.md, KNOWN_ISSUES.md and TESTING.md. No removals.

## V2.9 partial · 2026-12-28 · Rendered company checkpoint

Re-ran the existing company progression path from the current develop checkpoint. Added a local browser-only QA harness that loads a tier-ten company earned entirely by the deterministic self-funded Sara path (512 active ticks), with all ten licenses, three furnished rooms, both research projects and one assigned employee. Each fresh Chromium context verifies actual WebGL draw calls, independent finishes and free room travel, portfolio breakdown, a reload in the studio, a buy and sale through the studio terminal, return to the original occupied desk, one paid shift and its reload, plus backup persistence. No real player saves or cloud traffic are used. Added a tiny original SVG favicon at a relative path: the previous missing /favicon.ico was reproduced as the only console error causing the room test to fail on this browser. Both builds now include it.

64 Node tests and both production builds passed. Existing room QA passed at 1280×720 and emulated touch 320×568 and 568×320. Payroll/research QA passed at 1100×675, 568×320 and 360×740. Team/tutorial hire, pending reload, assignment, moved desk and trading passed at 1100×675 and 360×740. The new rendered harness passed all three full-company layouts: 1280×720, 360×740 and 667×375 (the latter two are emulated touch). Reviewed rendered starter, annex and studio frames.

Software Chromium / SwiftShader, low graphics, 0.45 pixel scale, 2-second real-time diagnostic samples with WebGL2 draw counts: 36.4 frame callbacks/s for the unfurnished 1280×720 starter, then 26.1–27.5 for the three fully furnished rooms at that viewport; 38.2–41.3 at 360×740 and 36.2–39.2 at 667×375. Frame interval p95 was 50 ms in the three furnished desktop samples and 33.4 ms in the touch-emulated samples. Actual render submissions were observed in every run. This is an instrumented, short software-rendered diagnostic under concurrent workstation load, not RTX, device or low-end performance sign-off; it does not establish the 60/30 FPS targets. Uninterrupted longer movement/frame pacing, memory and full-resolution device checks remain pending. V2.9 stays partial; do not start V3.0 until the remaining performance check is assessed. Existing private preview, hardware and cloud limitations remain.

Files · index.html, public/favicon.svg, qa/company-render.mjs, .gitignore, AI_HANDOFF.md, CURRENT_PROGRESS.md, CHANGELOG.md, ROADMAP.md, README.md, KNOWN_ISSUES.md, TESTING.md and ASSET_LICENSES.md. No simulation, audio, save-format, or gameplay changes; no files removed.

## V2.9 partial · 2026-12-20 · Company progression and endurance

Added a self-funded progression harness covering all hires, two purchases of rooms, fully furnished offices, scheduled wages, both research projects and ten headquarters tiers. The 10,000-tick stress run saved every tick, reloaded every 25 ticks and traded across all twelve companies.

64 Node tests and both builds passed. Node 24 measured 497, 512 and 497 active ticks to tier ten for Leo, Sara and Dev respectively under the three scripted paths. The long simulation took 2,769 ms here and the two serialized saves peaked at 11,294 bytes. These are simulation results only. Next measure rendered performance, rerun key browser flows and document limitations before V3.0.

Files · qa/company.mjs, tests/company.mjs, AI_HANDOFF.md, CURRENT_PROGRESS.md and CHANGELOG.md. No gameplay changes or removals.

## V2.8 · 2026-12-20 · Headquarters tiers and decoration

Added Headquarters to Rooms, nine optional license upgrades, cost review and confirmation, ten room finishes, physical pins, a company income breakdown and lesson twelve. No new staff slots or external assets. See f9cc335 for economics and migration.

62 Node tests, both builds and all ten browser scripts passed. Chromium at 1280×720, 320×568 and 568×320 exercised cancellation, upgrading to tier ten, switching finishes twice, reloading, then returning to an independently decorated room. Reviewed desktop and compact portrait screens. Existing workflows including SDK local mode, simulated handoff, payroll, research and staff movement passed. Software WebGL at half scale. Four V2.7 migration and rollback cases passed. No live service or hardware checks.

Files · index.html, src/directory.ts, src/guide.ts, src/main.ts, src/office.ts, src/style.css, tests/guide.mjs, qa/rooms.mjs, qa/team.mjs, AI_HANDOFF.md, CURRENT_PROGRESS.md, CHANGELOG.md, ROADMAP.md, README.md, GAME_DESIGN.md, ARCHITECTURE.md, ASSET_LICENSES.md, ECONOMY.md, KNOWN_ISSUES.md, TESTING.md. No removals.

Next · V2.9 company balance and load checks. Exercise progression without gifted cash, long-running payroll, repeated restores, save sizes and render timing. Distinguish software measurements from device checks.

## V2.8 partial · 2026-12-20 · Headquarters rules

Added ten tiers, individual room finishes, a single company-wide license rate and asset accounting. Format 12 gives format 11 offices the starter tier and keeps their rooms. No UI or 3D changes yet.

62 Node tests and both builds passed, including sequential upgrades, retained value, no double payment, independent finishes and migration. Browser checks pending. Next add the Headquarters controls, confirmation, 3D decorations and lesson twelve. Keep the starter staffing scope clear. No new audio.

Files · src/headquarters.ts, src/market.ts, tests/headquarters.mjs, tests/furnishings.mjs, AI_HANDOFF.md, CURRENT_PROGRESS.md and CHANGELOG.md. No removals.

## V2.7 · 2026-12-20 · Additional rooms and floors

Added the Rooms directory and F shortcut, operations annex, upstairs studio, separate furnishings, location-aware navigation, portfolio totals and lesson eleven. Both rooms share the starter shell with different 3D decor. The employee remains in the original suite. See 60a2d8d for the ownership model.

59 Node tests, both builds and all ten browser scripts passed. Exercised the directory, buying, entering, cancellation, independent server placements, reloading, trading and returning to the assigned desk at 1280×720, 320×568 and 568×320. Reviewed rendered desktop rooms and three directory layouts. Verified four real V2.6 migrations and rollback protection. Software WebGL at half scale, emulated touch only. Local SDK and simulated portal tests used no live account.

Files · index.html, src/directory.ts, src/main.ts, src/office.ts, src/guide.ts, src/style.css, qa/rooms.mjs, qa/team.mjs, tests/guide.mjs, AI_HANDOFF.md, CURRENT_PROGRESS.md, CHANGELOG.md, ROADMAP.md, README.md, GAME_DESIGN.md, ARCHITECTURE.md, ECONOMY.md, ASSET_LICENSES.md, TESTING.md, KNOWN_ISSUES.md. No removals or audio changes.

Next · V2.8 ten headquarters tiers and decoration, with price previews, visible progression and persistence. Preserve the three room layouts, payroll and research.

## V2.7 partial · 2026-12-20 · Room ownership and floor plans

Added two expansion purchases, active room tracking, layout validation and accounting for equipment and property across floors. Starter staff remain unique. Format 11 adds empty extensions and opens old offices in the starter suite. Do not enable room switching before routing the renderer, previews and movement through roomLayout.

59 tests and both builds passed. Browser checks pending. Next add the Rooms dialog, distinct interiors, context-sensitive navigation and the expansion lesson. Test migration, cancel, purchase, travel, storage, trading and return to staff.

Files · src/market.ts, src/rooms.ts, tests/rooms.mjs, tests/furnishings.mjs, AI_HANDOFF.md, CURRENT_PROGRESS.md and CHANGELOG.md. No removals. Existing external checks remain open.

## V2.6 · 2026-12-20 · Research and automation

Added Team research, sequential project payments and timers, a market scanner with a direct link to the order screen, optional scheduled breaks and lesson ten. Inspecting never places an order. See a5ef955 for rules, migration and tests.

56 Node tests, both builds and all nine browser scripts passed. Checked mid-project reload, final unlock, cancelling the next wage, the exact symbol and unchanged positions at 1100×675, 568×320 and 360×740. Fixed a test that compared the symbol plus percentage with the symbol alone. Reviewed three research layouts. Compact landscape scrolls for the full scanner summary. Existing browser checks used 0.5 scale software WebGL. Four V2.5 migration and rollback combinations passed with genuine old clients. No upload, private preview, hardware or cloud sign-off.

Files · index.html, qa/payroll.mjs, qa/team.mjs, src/guide.ts, src/main.ts, src/style.css, src/team.ts, tests/guide.mjs, AI_HANDOFF.md, CURRENT_PROGRESS.md, CHANGELOG.md, ROADMAP.md, README.md, GAME_DESIGN.md, ECONOMY.md, ARCHITECTURE.md, TESTING.md, KNOWN_ISSUES.md. No removals or new audio.

Next · V2.7 additional rooms and floors. Keep the original layout, single employee identity, purchases and assigned desk safe across room changes. Test both inputs and earlier saves.

## V2.6 partial · 2026-12-20 · Research and break scheduling

Added two sequential timed projects, a percentage scanner and explicit break scheduling for repeat shifts. Market format 10 migrates format 9 payroll without changing a schedule. No new controls yet. Next wire Team, Market wire and the tutorial to research, then test purchase, cancellation, rest and reload on touch and laptop.

56 Node tests and both builds passed. Browser checks pending. No new audio. Hardware and cloud checks remain deferred.

Files · src/research.ts, src/market.ts, src/payroll.ts, tests/research.mjs, tests/furnishings.mjs, AI_HANDOFF.md, CURRENT_PROGRESS.md and CHANGELOG.md. No removals.

## V2.5 · 2026-12-20 · Wages, productivity and morale

Implemented opt-in paid shifts, automatic renewal by choice, morale recovery, a productivity and wage preview, totals in Portfolio and lesson nine. Existing hires keep their free reports. No new audio. See 83d8d24 for the simulation, tests and migration.

52 Node tests, both builds and all nine QA scripts passed. Chromium payroll at 1100×675 and emulated touch 568×320 and 360×740 checked the tutorial, repeat, mid-shift reload, renewal, stop and rest. Corrected a timeout in the controlled test clock with integer timestamps and independent polling. Reviewed all three payroll screens. Other QA included standalone and simulated portal recovery trading, local official SDK, handoff, staff motion and office checks. Used software WebGL at half scale. Four genuine V2.4 save and rollback combinations preserved assignments, preferences and backups. No physical hardware or live sync claims.

Files · index.html, src/guide.ts, src/main.ts, src/style.css, src/team.ts, tests/guide.mjs, qa/team.mjs, qa/payroll.mjs, AI_HANDOFF.md, CURRENT_PROGRESS.md, CHANGELOG.md, README.md, ROADMAP.md, KNOWN_ISSUES.md, ECONOMY.md, GAME_DESIGN.md, ARCHITECTURE.md, TESTING.md. No removals.

Next · V2.6 research and automation. Keep purchases explicit, show the practical outcome and teach it. Preserve payroll, old saves and player control of trades.

## V2.5 partial · 2026-12-20 · Payroll simulation and migration

Added paid work, opt-in renewal, morale recovery, role-specific earnings and Dev's forecast. Format 9 imports format 8 staff off shift and preserves envelope 3. No player controls yet. Next add shift quotes and renewal controls to Team, update the tutorial and HUD, then run browser QA including reload, stop and small touch screens.

52 Node tests and both builds passed. Browser QA pending. Earlier clients protect these saves as future data. Existing hardware and cloud limitations remain.

Files · src/payroll.ts, src/market.ts, tests/payroll.mjs, tests/furnishings.mjs, AI_HANDOFF.md, CURRENT_PROGRESS.md and CHANGELOG.md. No removals.

## V2.4 · 2026-12-20 · Employee walking, activities and reactions

Added an articulated colleague, rolling chair, keyboard and mouse interactions, chart reading, standing breaks and quote and event cues. Updated assignment guidance. Isolated cacheable Three.js chunks. Largest file is 324.29 kB, without changing the warning threshold. Format 8 and envelope 3 remain unchanged.

48 tests, both production builds and all eight browser scripts passed. Chromium software WebGL used half scale for existing QA including standalone trading and simulated portal recovery, local official SDK and nested handoff. Full-scale motion passed at 1366×768, 844×390 and 320×568. Reviewed desktop and emulated phone frames. Across scripts all ten requested viewport sizes were exercised. No physical performance, live cloud or preview verification.

Files · src/office.ts, src/main.ts, src/guide.ts, qa/motion.mjs, vite.config.ts, AI_HANDOFF.md, CURRENT_PROGRESS.md, CHANGELOG.md, ROADMAP.md, README.md, ASSET_LICENSES.md, ARCHITECTURE.md, GAME_DESIGN.md, TESTING.md and KNOWN_ISSUES.md. No removals. See 7bc2fb0 for the movement model and tests.

Next · V2.5 wages, productivity and morale. Explain recurring costs before commitment, protect earlier hires and low balances, test payroll timing and extend the guide.

## V2.4 partial · 2026-12-20 · Staff movement and market cues

Added optional route clearance, approach selection, walking, chair transitions, a standing break and selected-stock and event cues. No save changes. The renderer still shows the V2.3 seated model. Next connect the articulated model in src/office.ts, forward market changes, update lesson seven and verify the rendered paths, moves, reload and touch workflows.

48 Node tests passed including all 62 valid single-workstation layouts. Both builds passed with the existing chunk warning. Browser checks pending. System Chromium is missing its binary. A temporary Chromium 141 executable is available for local verification this session.

Files · src/navigation.ts, src/staffMotion.ts, tests/staffMotion.mjs, CONTINUE_PROMPT.md, AI_HANDOFF.md, CURRENT_PROGRESS.md and CHANGELOG.md. No files removed.

## V2.3 · 2026-12-20 · Recruitment, desk assignment and guided play

Added Team, three illustrated candidates with distinct reports, fee previews, a separate free assignment step and a seated 3D employee who stays with the workstation. Expanded the guide through the $2,000 goal. Explain shows paused lessons, worked examples, error recovery and navigation. Live orders preview cost and sale profit using the execution math. Reading ahead never executes an action. Existing skip choices persist. No new audio, staff walking, wages or automation.

44 Node tests, both production builds and all seven browser scripts passed. Chromium followed the guide from the desk through a pending hire, assignment, moving the workstation, two reloads and trading using mouse, keyboard and emulated touch. Tested portrait 360×740 and laptop 1100×675, plus recruitment resizing to 320×568, 568×320, 667×375 and 800×450. Reviewed all eight chapters and hired Dev at 844×390 and 1366×768 using standard graphics and device scale 1. Genuine V2.2 saves retained all four items, holdings and both guide preferences. A simulated device handoff resumed a pending hire and rejected the stale write. Older code refused to overwrite format 8. The 549 kB chunk warning remains. No hardware, cloud or private preview sign-off.

Files · AI_HANDOFF.md, ASSET_LICENSES.md, CHANGELOG.md, CURRENT_PROGRESS.md, GAME_DESIGN.md, KNOWN_ISSUES.md, README.md, ROADMAP.md, TESTING.md, index.html, qa/team.mjs, src/main.ts, src/market.ts, src/office.ts, src/style.css, src/team.ts, tests/platform.mjs. No files removed.

## V2.3 partial · 2026-12-20 · Staff rules and tutorial chapters

Added a one-seat recruitment model, three information reports, explicit desk assignment, format 8 migration and eight state-based tutorial lessons. The new screens and seated character are still pending.

43 Node tests and both production builds passed. Verified one-time fees, stale actions, report math, preserved guide choices, desk moves, migration and tutorial progress. Browser testing awaits the interface.

Files · AI_HANDOFF.md, ARCHITECTURE.md, CHANGELOG.md, CURRENT_PROGRESS.md, ECONOMY.md, KNOWN_ISSUES.md, ROADMAP.md, TESTING.md, src/guide.ts, src/market.ts, src/staff.ts, tests/furnishings.mjs, tests/guide.mjs, tests/staff.mjs. No files removed.

## V2.2 · 2026-12-20 · Furnish the starter suite

Added the Furnish catalog, a live-screen staff workstation, income-producing server and decorative file cabinet alongside the free planter. A selected tile now anchors the preview. Use touch, mouse or arrow keys to position it. The inspector reserves the chair approach. Preview prices, cash, income and Portfolio reflect the purchase rules from bcbee58. Owned items move for free. Low graphics reuses a stationary plan between changes. The existing non-musical click is unchanged.

37 Node tests, standalone and CrazyGames builds, and all six browser scripts passed. Checked trading and recovery in both builds, nested handoff, official SDK local mode, platform mute, the 45 ms click and the saved sound switch. In Chromium the 1100×675 laptop and 667×375 touch workflows placed and restored all four items. Touch purchasing ran at 360×740. Checked controls down to 320×568 and 568×320. Full-resolution workstation purchases also passed at 1366×768 and 844×390. All 82 valid V2.1 planter layouts migrated and the V2.1 client protected newer saves. Software WebGL and emulated touch only. Vite still warns about a 536 kB chunk. No upload or private preview.

Files · AI_HANDOFF.md, ASSET_LICENSES.md, CHANGELOG.md, CURRENT_PROGRESS.md, GAME_DESIGN.md, KNOWN_ISSUES.md, README.md, ROADMAP.md, TESTING.md, index.html, qa/audio.mjs, qa/office.mjs, src/main.ts, src/market.ts, src/office.ts, src/style.css, tests/platform.mjs. No files removed.

## V2.2 partial · 2026-12-20 · Office purchase rules and routes

Implemented multi-item validation, costs, server earnings, asset valuation, a monitor reserve and format 7 migration. Recovery now counts only liquid funds. The browser still offers just the planter at this checkpoint.

36 Node tests and both production builds passed. Checked chair access, collisions, cancelled quotes, free moves, recovery, income, migration and backup preservation. Browser verification awaits the catalog and models.

Files · AI_HANDOFF.md, ARCHITECTURE.md, CHANGELOG.md, CURRENT_PROGRESS.md, ECONOMY.md, KNOWN_ISSUES.md, ROADMAP.md, TESTING.md, src/market.ts, src/navigation.ts, tests/furnishings.mjs. No files removed.

## V2.1 · 2026-12-20 · Planter placement on laptop and phone

Expanded the office test to reload the saved planter, move it to a different tile, cancel and reopen the original position before returning to trading. Added an optional low graphics mode to browser QA and documented touch, keyboard and non-musical audio requirements. The runtime and save format are unchanged from the partial checkpoint.

31 Node tests and standalone and CrazyGames production builds passed. Chromium with software WebGL passed the office workflow on 1100×675 mouse/keyboard and 667×375 emulated touch. The planter stayed at F5, 90° after cancelling a move to G4. Checked the toolbar at 360×740, 1024×768 and 640×320. The five-layout smoke test, standalone and simulated portal trading with and without recovery, nested handoff and official SDK localhost save, mute and failure checks passed. Used low graphics and device scales 0.4–0.5. No upload, private preview or hardware testing.

Files · AGENTS.md, AI_HANDOFF.md, CHANGELOG.md, CURRENT_PROGRESS.md, KNOWN_ISSUES.md, README.md, ROADMAP.md, TESTING.md, qa/browser.mjs, qa/office.mjs. No files removed.

## V2.1 partial · 2026-12-20 · Planter model and input

Added a movable two-tile wooden planter with a live 3D preview. Rotation, cancellation, collision and route validation share the same footprint. A confirmed placement persists in the office. Rejected or cancelled positions leave the save untouched.

31 tests and production build passed. Chromium desktop at 1100×675 verified rotation, cancel, blocked and accepted placement, saved coordinates, move cancellation and trading access. Software WebGL on the touch run is still in progress.

Files · AI_HANDOFF.md, ARCHITECTURE.md, ASSET_LICENSES.md, CHANGELOG.md, CURRENT_PROGRESS.md, TESTING.md, index.html, qa/office.mjs, src/main.ts, src/office.ts, src/style.css. No files removed.

## V2.1 partial · 2026-12-20 · Placement validation and routing

Added two-cell footprints, orientation and aisle checks, optional placement collision in navigation and market format 6 with an empty default layout. No placement buttons yet.

31 tests and standalone build passed. Checked all 192 anchor and rotation combinations for desk access on accepted plans. Verified blocked areas, rotation, malformed layouts and migration. Browser checks pending placement UI.

Files · AI_HANDOFF.md, CHANGELOG.md, CURRENT_PROGRESS.md, KNOWN_ISSUES.md, ROADMAP.md, TESTING.md, src/market.ts, src/navigation.ts, tests/placement.mjs. No files removed.

## V2.0 · 2026-12-20 · Elevated office management view

Verified the revised planning camera clears the controls and shows the whole floor on desktop and phone. The previous partial checkpoint contains the camera, ray-picked inspection grid, input handling, tests and design notes. No purchases in this version.

28 tests and the production build passed. Reviewed headless Chromium 1100×675 and emulated 667×375 frames at half device scale. Both selected a tile, exited and reached trading. The toolbar fit 360×740, 1024×768 and 640×320 after resize.

Files · AI_HANDOFF.md, CHANGELOG.md, CURRENT_PROGRESS.md, KNOWN_ISSUES.md, README.md, ROADMAP.md, TESTING.md. No files removed.

## V2.0 partial · 2026-12-20 · 3D office plan and tile picking

Added an overhead planning camera, Office control, 48 selectable tiles and a live floor inspector. The market continues while the player is stationary. Reframed the camera after spotting a toolbar overlap.

28 tests and standalone production build passed. Initial Chromium runs at 1100×675 and touch-emulated 667×375 entered the plan, selected a cell, exited and reached trading. The front row touched the bottom controls. Adjusted camera pitch and zoom to reserve space. Repeat visual check running.

Files · AI_HANDOFF.md, CHANGELOG.md, CURRENT_PROGRESS.md, GAME_DESIGN.md, KNOWN_ISSUES.md, ROADMAP.md, TESTING.md, index.html, qa/office.mjs, src/main.ts, src/navigation.ts, src/office.ts, src/style.css, tests/navigation.mjs. No files removed.

## V1.9 partial · 2026-12-20 · Local trading and device handoff QA

Added an embedded two-profile regression for a loss, legacy save migration and recovery. Fixed unchanged saves rotating out the previous distinct backup. Protected newer or independently replaced backups. Owner requested GitHub and local testing only. The private preview exit is still open.

27 automated tests and both production builds passed. A local simulated Data transfer between Chromium profiles at 800×450 desktop and 844×390 emulated touch, both at 0.45 scale, migrated three issuers, preserved a partial sale and basis, recorded a $680 loss across two sales, earned the shortfall and installed the monitor in a nested iframe. Actual cross-device cloud sync and private preview remain unverified.

Files · AI_HANDOFF.md, CHANGELOG.md, CURRENT_PROGRESS.md, KNOWN_ISSUES.md, ROADMAP.md, TESTING.md, qa/handoff.mjs, src/main.ts, src/storage.ts, tests/storage.mjs. No files removed.

## V1.8 · 2026-12-20 · CrazyGames Data integration

Connected SDK v3 before game startup, protected device and portal saves from cross-writes, added platform mute and gameplay events, and isolated the two builds. Login changes invalidate old writes. Failed loads offer retry or unsaved play.

25 automated tests and both production builds passed. Five portal files total 549,027 bytes excluding the SDK. Chromium at 1100×675 and touch-emulated 667×375 passed simulated portal trading, pause, resume, recovery from zero funds and upgrade checks at 0.45 scale. The official v3 SDK in local mode at 800×450 reported mute, saved a share and restored it on reload. A blocked SDK script offered session play. No portal upload or real account sync test.

Files · .gitignore, AI_HANDOFF.md, ARCHITECTURE.md, CHANGELOG.md, CRAZYGAMES.md, CURRENT_PROGRESS.md, KNOWN_ISSUES.md, README.md, ROADMAP.md, TESTING.md, index.html, package.json, qa/sdk.mjs, qa/trading.mjs, src/boot.ts, src/main.ts, src/preferences.ts, src/style.css. No files removed.

## V1.8 partial · 2026-12-20 · CrazyGames save adapter

Added a typed adapter for the CrazyGames v3 Data, Game and User APIs. It waits for initialization, blocks stale writes on account transitions and tracks platform mute. Runtime still uses browser storage.

25 tests and standalone build passed. A local SDK double covered two clients, legacy migration, account change, gameplay signals, muted audio setting, disabled Data, quota failure, initialization timeout and network loss. No live SDK or layout changes at this checkpoint.

Files · AI_HANDOFF.md, CHANGELOG.md, CURRENT_PROGRESS.md, KNOWN_ISSUES.md, ROADMAP.md, TESTING.md, src/platform.ts, src/storage.ts, tests/platform.mjs. No files removed.

## V1.7 · 2026-12-20 · Recovery contracts

Replaced the instant grant with a free playable invoice check. Its live fee accounts for remaining investments, blocks repeat payments for a covered shortfall, and allows an office with zero cash and no shares to trade again.

22 automated tests and production build passed. Tested quiet and adverse markets, fee changes, duplicate input, restored progress and all opening rewards. In low graphics Chromium at 0.45 scale, desktop and emulated touch started at zero, rejected a wrong total, earned funds, traded, viewed activity and installed the monitor. Resized through phone, tablet and iframe widths.

Files · AI_HANDOFF.md, CHANGELOG.md, CURRENT_PROGRESS.md, ECONOMY.md, KNOWN_ISSUES.md, README.md, ROADMAP.md, TESTING.md, index.html, qa/trading.mjs, src/main.ts, src/market.ts, src/style.css, tests/contracts.mjs. No files removed.

## V1.6 · 2026-12-20 · Skippable first trade guide

The highlighted approach button opens the computer automatically for new players. The guide follows actual trades and offers a one-share selection if an order cannot execute. Players can skip from either view, resume from Pause and finish at the monitor without repeating a reward. Migrated existing traders with guidance off.

19 tests and production build passed. Chromium low graphics at 0.45 scale checked office skip, saved flag, pause and resume, desk routing, buy, sell, skip at the desk, history and upgrade with desktop and emulated touch. Width checked at 360×740, 1024×768 and 800×450. The separate fixed V1.5 build passed the earlier tablet reload, balance and pause checks.

Files · AI_HANDOFF.md, ARCHITECTURE.md, CHANGELOG.md, CURRENT_PROGRESS.md, GAME_DESIGN.md, KNOWN_ISSUES.md, README.md, ROADMAP.md, TESTING.md, index.html, qa/trading.mjs, src/main.ts, src/market.ts, src/style.css, tests/market.mjs. No files removed.

## V1.5 · 2026-12-20 · Dividends and trading activity

Added persistent realized profit and dividends, a 40-entry trading history, average cost and remaining basis. Corrected the singular share label and switched partial sales to exact integer allocation. Dividend cash comes out of the closing quote. Older saves retain positions and start new totals at zero.

18 automated tests and production build passed. Covered migration, losses, basis rounding, history limits, ex-dividend valuation and reload. Low graphics Chromium at 1100×675 and emulated 667×375 verified both trade rows, totals, upgrade and width checks, including phone and tablet resizes, at 0.45 device scale. An overlapping build invalidated an older tablet reload run. Repeat reload checks on a fixed build and keep dist unchanged during browser tests.

Files · AI_HANDOFF.md, ARCHITECTURE.md, CHANGELOG.md, CURRENT_PROGRESS.md, ECONOMY.md, KNOWN_ISSUES.md, README.md, ROADMAP.md, TESTING.md, index.html, qa/trading.mjs, src/main.ts, src/market.ts, src/style.css, tests/market.mjs. No files removed.

## V1.4 · 2026-12-20 · Market wire and risk reports

Completed market cycles and supply events. The interactive report lists affected firms, live exposure and directional risk. Picking a symbol returns to its chart. Kept close controls visible while scrolling. Added browser coverage for saved events.

15 tests and production build passed. Headless Chromium with low graphics and 0.45 device scale loaded a shock, selected Nova, checked exposure, sold and upgraded at 1100×675 and touch-emulated 667×375, with width checks after resizing to phone, tablet and iframe dimensions. Corrected a test that expected mixed case on an uppercase label. The full-size software renderer timed out, so this is layout and functional coverage only.

Files · AI_HANDOFF.md, ARCHITECTURE.md, CHANGELOG.md, CURRENT_PROGRESS.md, ECONOMY.md, KNOWN_ISSUES.md, README.md, ROADMAP.md, TESTING.md, index.html, qa/trading.mjs, src/main.ts, src/style.css. No files removed.

## V1.4 partial · 2026-12-20 · Supply shock simulation

Added four market phases, eight sector stories and six-move event windows. Market format 3 imports previous positions with no active shock. Added the original continuation prompt and working checkpoint.

15 Node tests and production build passed, including sector isolation, event migration, expiry and phase rotation. System Chromium launcher lacked its binary. Retrying browser checks with a separate headless Chromium and software WebGL 2.

Files · AI_HANDOFF.md, CHANGELOG.md, CONTINUE_PROMPT.md, CURRENT_PROGRESS.md, KNOWN_ISSUES.md, ROADMAP.md, TESTING.md, src/market.ts, tests/market.mjs. No files removed.

## V1.3 · 2026-12-20 · Rolling candlesticks

Replaced terminal chart decorations with open, high, low and close values derived from actual simulated quotes. Select 3, 9 or 18 seconds per candle over the latest 24 moves. Added marked position value to the order section.

Passed 13 tests and production build. Checked extrema, shared boundaries and interval validation. Chromium 1050×640 and emulated 844×390 switched through all three periods, verified 8, 4 and 24 bars, traded, upgraded and reloaded. Inspected short landscape layout.

Files · `package-lock.json`, `index.html`, `src/main.ts`, `src/market.ts`, `src/style.css`, `tests/market.mjs`. No files removed.

## V1.2 · 2026-12-20 · Custom share orders

Added numeric share entry alongside presets, separate maximum buy and sell sizes and clear affordability feedback. Empty or invalid entries disable both buttons and cannot become a Max order.

Passed 12 tests and production build. At 1050×640 and touch-emulated 844×390 verified zero, empty, fractional and oversized inputs, bought seven shares, sold Max, upgraded and reloaded.

Files · `package-lock.json`, `index.html`, `src/main.ts`, `src/market.ts`, `src/style.css`, `tests/market.mjs`. No files removed.

## V1.1 · 2026-12-20 · Twelve companies and sector moves

Added nine issuers and four sectors. Stocks share a sector pulse and receive smaller moves when a peer makes news. Save envelope 3 adds nine empty positions to older three-company games, preserving holdings and equipment. Prior clients using envelope 2 recognize the newer envelope as future data.

Passed 11 tests and production build. Migration and neutral-noise sector tests passed. Selected the twelfth company, traded, upgraded and restored the office in Chromium at 1050×640 and touch-emulated 360×740.

Files · `package-lock.json`, `src/main.ts`, `src/market.ts`, `src/style.css`, `tests/market.mjs`, `src/storage.ts`, `tests/storage.mjs`. No files removed.

## V1.0 · 2026-12-20 · Interactive trading terminal

Added a scrollable watchlist, desktop trend lines, simulated day counter, recent high and low, selected order symbol, and receipts with unit price and total. Mobile hides the miniature charts to keep order controls readable.

Passed 9 tests, production build and Chromium desktop and emulated touch. Switched to Nova, bought ten, checked the unit price receipt, sold, upgraded and reloaded. Inspected terminal layout.

Files · `package.json`, `package-lock.json`, `index.html`, `src/main.ts`, `src/style.css`. No files removed.

## V0.9 · 2026-12-20 · Office browser regression checks

Added a repeatable desktop and touch smoke test. Compact balances preserve space on phones and Portfolio shows the full amount. Market timing now handles low frame rates separately from movement and discards time away from the tab. Reset interrupted camera drags.

Passed 9 tests, production build and five Chromium layouts (1280×720, 800×450, touch emulation at 667×375, 360×740 with resize and 1024×768). Checked trading, upgrade, reload, billion-dollar balances, overflow and pause. Fixed the QA script’s optional dependency lookup after an initial import failure. Real device sign-off pending.

Files · `package.json`, `package-lock.json`, `src/main.ts`, `src/style.css`, `qa/browser.mjs`. No files removed.

## V0.8 · 2026-12-20 · Sound and graphics settings

Added on-device preferences, optional synthesized button clicks and a lower graphics mode with capped resolution, shadows off and simplified lighting. Progress and preferences use separate keys.

Passed 9 tests and production build. Chromium at 1050×640 and emulated touch 844×390 checked pause across a market interval, settings persistence through reload and a purchase with low graphics and effects muted. Audio playback was not assessed by ear.

Files · `package.json`, `package-lock.json`, `index.html`, `src/main.ts`, `src/office.ts`, `src/style.css`, `src/preferences.ts`. No files removed.

## V0.7 · 2026-12-20 · Compact touch controls

Added a touch sprint toggle, Shift to sprint on keyboards, a collapsible mission panel, larger pause target and space for touch controls on short and narrow screens. Movement and route braking share the same speed.

Passed 9 tests and production build. Chromium touch emulation at 640×320 and 360×740 checked mission folding, sprint toggle, portfolio, movement to desk, purchase and restored holdings. Inspected both layouts. Portrait balance labels need extra room for larger values.

Files · `package.json`, `package-lock.json`, `index.html`, `src/main.ts`, `src/office.ts`, `src/style.css`. No files removed.

## V0.6 · 2026-12-20 · Founder HUD and portfolio

Added opening goal progress, average desk income, desktop shortcuts and a live portfolio. The portfolio itemizes cash, positions, open profit or loss and the second monitor. Players can open trading from anywhere via the portfolio.

Passed 9 tests and production build. Chromium 1050×640 and touch-emulated 844×390 opened the portfolio, routed to the terminal, purchased a share and verified restored holdings after reload. Inspected desktop HUD.

Files · `package.json`, `package-lock.json`, `index.html`, `src/main.ts`, `src/style.css`. No files removed.

## V0.5 · 2026-12-20 · Live starter office

Both screens show the selected stock’s live price and recent moves. Picking a monitor routes the founder to the computer and opens trading automatically. Added a brass reading lamp, desk notes and a wall clock synchronized to local time.

Initial build caught a malformed chart label. A browser run against stale output timed out. After correcting and rebuilding, 9 tests and production build passed. Repeated direct monitor selection, buy, sale, upgrade and reload on Chromium at 1050×640 and touch-emulated 844×390.

Files · `package.json`, `package-lock.json`, `src/main.ts`, `src/office.ts`. No files removed.

## V0.4 · 2026-12-20 · Office navigation and camera

Added obstacle-aware tap routes, a desk approach point, follow and overview modes, drag rotation, wheel zoom and camera-relative movement. Corrected overlapping shirt surfaces and added navigation tests.

Passed 9 tests, production build and Chromium at 1050×640 and touch-emulated 844×390. Switched camera, dragged, approached desk, traded, upgraded and reloaded. Checked sampled walkable points for routes to the desk.

Files · `package.json`, `package-lock.json`, `index.html`, `src/main.ts`, `src/office.ts`, `src/style.css`, `src/navigation.ts`, `tests/navigation.mjs`. No files removed.

## V0.3 · 2026-12-20 · Bring the founder to life

Reworked the procedural founder around reference 09 with a swept fringe, detailed eyes, jacket, cuffs and sneakers. Added articulated knees and elbows, blinking, breathing, head turns and distance-driven strides blended into idle. Facing follows actual displacement.

Production build and seven tests passed. Chromium reached and opened the terminal using keys at 1200×700 and emulated joystick input at 844×390.

Files · `package.json`, `package-lock.json`, `src/office.ts`. No files removed.

## V0.2 · 2026-12-20 · Recoverable local saves

Added a typed local save adapter with a revision envelope, legacy import, previous-good backup and explicit recovery. Older tabs pause on changes. Future saves and failed writes offer session-only play.

Passed npm test (7) and npm run build. Chromium at 1050×640 and emulated touch 844×390 loaded an upgraded V0.1 office, detected another tab, restored a damaged primary by choice and left a future save unchanged.

Files · `package.json`, `package-lock.json`, `index.html`, `tsconfig.json`, `src/main.ts`, `src/style.css`, `src/storage.ts`, `tests/storage.mjs`. No files removed.

## V0.1 · 2026-12-20 · First playable office

- Added the TypeScript, Three.js and Vite project, dependency lock, Windows launcher and Three.js notice.
- Added an original WebGL office, animated player, keyboard and touch controls, walk-to-desk action, pause and responsive trading terminal.
- Added three simulated stocks, live chart, cost basis, order sizes, four objectives, automatic browser saves and a visible income-producing upgrade. Added recovery funds for a depleted account before the upgrade.
- Adjusted camera framing after checking the desktop and phone layouts. No references or earlier history removed.
- Passed three Node tests and production build. Browser playthroughs passed in Chromium with desktop and two emulated phone sizes. Real hardware, Windows launcher, cloud saves and portal QA remain open.

## V0.0 · 2026-12-20 · Planning baseline

- Added the public overview, contributor rules, AI handoff, version plan, game design, economy, architecture, art, licensing, QA, known issues and CrazyGames notes.
- Indexed all 24 original WebP references in three groups. Kept concept art separate from runtime assets.
- Checked source file identities and image blob hashes. No gameplay exists at this milestone. No files removed.
