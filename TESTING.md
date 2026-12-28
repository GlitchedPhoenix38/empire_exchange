# QA checklist

Log actual tests per version in CHANGELOG.md. Separate automated checks, emulation, real hardware and CrazyGames preview results.

1. Clean install and production build. Serve the output under a nested path. Check for missing assets and script errors.
2. Test desktop keyboard and mouse, 800×450 iframe, 844×390 and 667×375 touch, tablet, orientation changes and paused tabs. Verify simultaneous movement and interaction, safe areas, readable numbers and reachable close controls.
3. Buy, sell, partially sell, reject overdrafts, cancel placement and check net worth. Test repeated input, zero cash, loss recovery, duplicate rewards and progression beyond initial objectives.
4. Reload after changes. Exercise malformed, newer and previous saves, storage failure, account switches and device handoff.
5. Check visual scale against 03, 09, 17–20. Measure frame rate during motion, memory growth and first playable download. Target 60 FPS desktop and 30 FPS mobile. Verify Chrome, Edge, iOS Safari, Android and a 4 GB Chromebook when available.
6. Follow CRAZYGAMES.md before release. Never report emulation as physical device testing.

## V0.1 recorded smoke run

On Node 24 run npm test and npm run build. Serve dist with npm run preview. In Chromium, start a clean profile per viewport. Reach Trade using W+A at 1200×700, dragging the stick up and left at 844×390, and Walk to desk at 667×375. Open Trade, buy one SOL, sell it, install the second monitor, reload and verify the $2,000 goal remains active. Pause and resume. These paths passed with no uncaught page errors in headless Chromium using software WebGL 2. Touch inputs were emulated. The terminal fit all three sizes without horizontal or vertical scrolling.

## V0.2

Passed npm test (7) and npm run build. Chromium at 1050×640 and emulated touch 844×390 loaded an upgraded V0.1 office, detected another tab, restored a damaged primary by choice and left a future save unchanged.

## V0.3

Production build and seven tests passed. Chromium reached and opened the terminal using keys at 1200×700 and emulated joystick input at 844×390.

## V0.4

Passed 9 tests, production build and Chromium at 1050×640 and touch-emulated 844×390. Switched camera, dragged, approached desk, traded, upgraded and reloaded. Checked sampled walkable points for routes to the desk.

## V0.5

Initial build caught a malformed chart label. A browser run against stale output timed out. After correcting and rebuilding, 9 tests and production build passed. Repeated direct monitor selection, buy, sale, upgrade and reload on Chromium at 1050×640 and touch-emulated 844×390.

## V0.6

Passed 9 tests and production build. Chromium 1050×640 and touch-emulated 844×390 opened the portfolio, routed to the terminal, purchased a share and verified restored holdings after reload. Inspected desktop HUD.

## V0.7

Passed 9 tests and production build. Chromium touch emulation at 640×320 and 360×740 checked mission folding, sprint toggle, portfolio, movement to desk, purchase and restored holdings. Inspected both layouts. Portrait balance labels need extra room for larger values.

## V0.8

Passed 9 tests and production build. Chromium at 1050×640 and emulated touch 844×390 checked pause across a market interval, settings persistence through reload and a purchase with low graphics and effects muted. Audio playback was not assessed by ear.

## V0.9

Passed 9 tests, production build and five Chromium layouts (1280×720, 800×450, touch emulation at 667×375, 360×740 with resize and 1024×768). Checked trading, upgrade, reload, billion-dollar balances, overflow and pause. Fixed the QA script’s optional dependency lookup after an initial import failure. Real device sign-off pending.

In an isolated checkout, run `npm ci`, `npm run build`, `npm install --no-save --package-lock=false playwright@1.62.1`, `npx playwright install chromium` and `node qa/browser.mjs`. Optional CHROME_PATH selects a local Chromium executable. Keep port 4288 free. Tests use fresh browser contexts and sample balances.

## V1.0

Passed 9 tests, production build and Chromium desktop and emulated touch. Switched to Nova, bought ten, checked the unit price receipt, sold, upgraded and reloaded. Inspected terminal layout.

## V1.1

Passed 11 tests and production build. Migration and neutral-noise sector tests passed. Selected the twelfth company, traded, upgraded and restored the office in Chromium at 1050×640 and touch-emulated 360×740.

## V1.2

Passed 12 tests and production build. At 1050×640 and touch-emulated 844×390 verified zero, empty, fractional and oversized inputs, bought seven shares, sold Max, upgraded and reloaded.

## V1.3

Passed 13 tests and production build. Checked extrema, shared boundaries and interval validation. Chromium 1050×640 and emulated 844×390 switched through all three periods, verified 8, 4 and 24 bars, traded, upgraded and reloaded. Inspected short landscape layout.

## V1.4 partial

15 Node tests and production build passed, including sector isolation, event migration, expiry and phase rotation. System Chromium launcher lacked its binary. Retrying browser checks with a separate headless Chromium and software WebGL 2.

Run `node qa/trading.mjs` after the production build with Node 24 and the same optional Playwright setup. This loads a known Technology shock in low graphics, advances a controlled animation clock, and exercises market wire selection, exposure, trades, monitor installation and responsive sizing. Use QA_CAPTURE=1 to capture the terminal in /tmp on Linux. QA_SCALE defaults to 1. Lower device scale for software rendering only.

## V1.4

15 tests and production build passed. Headless Chromium with low graphics and 0.45 device scale loaded a shock, selected Nova, checked exposure, sold and upgraded at 1100×675 and touch-emulated 667×375, with width checks after resizing to phone, tablet and iframe dimensions. Corrected a test that expected mixed case on an uppercase label. The full-size software renderer timed out, so this is layout and functional coverage only.

## V1.5

18 automated tests and production build passed. Covered migration, losses, basis rounding, history limits, ex-dividend valuation and reload. Low graphics Chromium at 1100×675 and emulated 667×375 verified both trade rows, totals, upgrade and width checks, including phone and tablet resizes, at 0.45 device scale. An overlapping build invalidated an older tablet reload run. Repeat reload checks on a fixed build and keep dist unchanged during browser tests.

## V1.6

19 tests and production build passed. Chromium low graphics at 0.45 scale checked office skip, saved flag, pause and resume, desk routing, buy, sell, skip at the desk, history and upgrade with desktop and emulated touch. Width checked at 360×740, 1024×768 and 800×450. The separate fixed V1.5 build passed the earlier tablet reload, balance and pause checks.

For a loss-recovery playthrough run `QA_RECOVERY=1 node qa/trading.mjs` in a POSIX shell. This starts both offices at zero cash, checks a wrong invoice total, earns recovery funds and trades through installation. Keep the production output unchanged for the duration of a browser run.

## V1.7

22 automated tests and production build passed. Tested quiet and adverse markets, fee changes, duplicate input, restored progress and all opening rewards. In low graphics Chromium at 0.45 scale, desktop and emulated touch started at zero, rejected a wrong total, earned funds, traded, viewed activity and installed the monitor. Resized through phone, tablet and iframe widths.

## V1.8 partial

25 tests and standalone build passed. A local SDK double covered two clients, legacy migration, account change, gameplay signals, muted audio setting, disabled Data, quota failure, initialization timeout and network loss. No live SDK or layout changes at this checkpoint.

After `npm run build:crazygames` run `QA_PORTAL=1 node qa/trading.mjs` with Node 24 and optional Playwright. It intercepts the SDK request with a local test double and asserts init order, play events, Data writes and isolation. Run `node qa/sdk.mjs` with network access for the official script in localhost mode. Alternatively SDK_PATH can point at a temporary local copy of the official v3 script. Keep port 4291 free. Local mode does not test cloud replication.

## V1.8

25 automated tests and both production builds passed. Five portal files total 549,027 bytes excluding the SDK. Chromium at 1100×675 and touch-emulated 667×375 passed simulated portal trading, pause, resume, recovery from zero funds and upgrade checks at 0.45 scale. The official v3 SDK in local mode at 800×450 reported mute, saved a share and restored it on reload. A blocked SDK script offered session play. No portal upload or real account sync test.

## Simulated device handoff

After building the portal target run `node qa/handoff.mjs` with Node 24, Playwright and port 4293 available. Two separate Chromium profiles run an embedded game from /play/ with a controlled clock and simulated SDK data. A legacy office with a losing holding sells three shares, transfers the resulting records, then sells the remainder in a touch context. Verify realized loss, cost basis, remaining backup, contract and upgrade. No credentials or cloud traffic are used.

Private preview remains separate. When explicitly authorized, check a fresh guest, a guest becoming a new member, a returning account with existing progress, switching users and loading a saved trade on a second physical device. Retest recovery, the first trade and resume in that environment before signing off the trading phase.

## V1.9 partial

27 automated tests and both production builds passed. A local simulated Data transfer between Chromium profiles at 800×450 desktop and 844×390 emulated touch, both at 0.45 scale, migrated three issuers, preserved a partial sale and basis, recorded a $680 loss across two sales, earned the shortfall and installed the monitor in a nested iframe. Actual cross-device cloud sync and private preview remain unverified.

Run `node qa/office.mjs` after the standalone build on port 4294 to test switching the camera, ray picking, returning to the desk and touch resizing. QA_CAPTURE=1 saves local review frames. QA_SCALE sets the optional test device scale.

## V2.0 partial

28 tests and standalone production build passed. Initial Chromium runs at 1100×675 and touch-emulated 667×375 entered the plan, selected a cell, exited and reached trading. The front row touched the bottom controls. Adjusted camera pitch and zoom to reserve space. Repeat visual check running.

## V2.0

28 tests and the production build passed. Reviewed headless Chromium 1100×675 and emulated 667×375 frames at half device scale. Both selected a tile, exited and reached trading. The toolbar fit 360×740, 1024×768 and 640×320 after resize.

## V2.1 partial

31 tests and standalone build passed. Checked all 192 anchor and rotation combinations for desk access on accepted plans. Verified blocked areas, rotation, malformed layouts and migration. Browser checks pending placement UI.

## V2.1 partial

31 tests and production build passed. Chromium desktop at 1100×675 verified rotation, cancel, blocked and accepted placement, saved coordinates, move cancellation and trading access. Software WebGL on the touch run is still in progress.

## V2.1

31 Node tests and standalone and CrazyGames production builds passed. Chromium with software WebGL passed the office workflow on 1100×675 mouse/keyboard and 667×375 emulated touch. The planter stayed at F5, 90° after cancelling a move to G4. Checked the toolbar at 360×740, 1024×768 and 640×320. The five-layout smoke test, standalone and simulated portal trading with and without recovery, nested handoff and official SDK localhost save, mute and failure checks passed. Used low graphics and device scales 0.4–0.5. No upload, private preview or hardware testing.

Use QA_LITE=1 and QA_SCALE=0.4 with node qa/browser.mjs on slow software WebGL hosts. Leave both unset for standard graphics. Do not rebuild while any browser script uses the output.

## V2.2 partial

36 Node tests and both production builds passed. Checked chair access, collisions, cancelled quotes, free moves, recovery, income, migration and backup preservation. Browser verification awaits the catalog and models.

## Office regression procedure

Run node qa/office.mjs against the standalone production build. The desktop path uses B, arrows, R, Escape and mouse clicks. The touch path uses the Office and Furnish controls. Both paths must reject a blocked preview, restore a saved planter at F5 after cancelling a move to G4, cancel a paid preview, charge once on purchase, rotate the owned cabinet for free, and keep all four items across reload. Check income, Portfolio and trading access. QA_CAPTURE=1 also saves the catalog and furnished suite for review.

## V2.2

37 Node tests, standalone and CrazyGames builds, and all six browser scripts passed. Checked trading and recovery in both builds, nested handoff, official SDK local mode, platform mute, the 45 ms click and the saved sound switch. In Chromium the 1100×675 laptop and 667×375 touch workflows placed and restored all four items. Touch purchasing ran at 360×740. Checked controls down to 320×568 and 568×320. Full-resolution workstation purchases also passed at 1366×768 and 844×390. All 82 valid V2.1 planter layouts migrated and the V2.1 client protected newer saves. Software WebGL and emulated touch only. Vite still warns about a 536 kB chunk. No upload or private preview.

Run node qa/audio.mjs after the local CrazyGames production build with port 4296 free. The script intercepts the SDK, checks one short non-looping buffer, verifies mute and confirms the touch setting persists. This checks playback behavior programmatically. It does not assess audible quality.

The five-layout smoke test and trading checks used low graphics and device scales 0.4–0.45. Office and audio checks used 0.5. Additional standard graphics checks used scale 1. For rollback testing, load the V2.1 SaveSlot from 1907cef in an isolated folder. Enumerate the 192 anchor and orientation pairs, save each valid layout, migrate it with V2.2 and confirm the old slot reports future without changing either record.

## V2.3 partial

43 Node tests and both production builds passed. Verified one-time fees, stale actions, report math, preserved guide choices, desk moves, migration and tutorial progress. Browser testing awaits the interface.

## Team and tutorial procedure

Run node qa/team.mjs after the standalone build with port 4298 free. Set CHROME_PATH for a local Chromium binary, QA_SCALE for device scale and QA_CAPTURE=1 for optional screenshots. It starts each profile from an empty office. Check lesson navigation, a paused market, recovery from an invalid share count, the first buy, sale and upgrade. Open Team before a workstation exists. Plan the desk, select Sara, hire her, reload before assigning and then move or rotate the assigned desk. Reload again, check the report and seat location, then reach trading. In Pause, review all eight lessons after skipping hints. Confirm reading does not pay rewards.

## V2.3

44 Node tests, both production builds and all seven browser scripts passed. Chromium followed the guide from the desk through a pending hire, assignment, moving the workstation, two reloads and trading using mouse, keyboard and emulated touch. Tested portrait 360×740 and laptop 1100×675, plus recruitment resizing to 320×568, 568×320, 667×375 and 800×450. Reviewed all eight chapters and hired Dev at 844×390 and 1366×768 using standard graphics and device scale 1. Genuine V2.2 saves retained all four items, holdings and both guide preferences. A simulated device handoff resumed a pending hire and rejected the stale write. Older code refused to overwrite format 8. The 549 kB chunk warning remains. No hardware, cloud or private preview sign-off.

## V2.4 · Staff motion

Run node qa/motion.mjs on port 4299 after the standalone build. QA_CAPTURE=1 records walking, sitting, working and standing frames in /tmp. The test drives a pending hire around a server, pauses the walk, checks all three reactions using controlled market noise, rotates the desk and reloads the assigned save. The controlled animation clock cannot measure frame rate. Use QA_SCALE=1 for visual review.

## V2.5 · Payroll

Use node qa/payroll.mjs on port 4300. Load a format 8 hire, check the backup, open lesson nine, start repeating work, reload after four ticks, verify the second debit and stop. Check both totals in Portfolio and morale recovery. QA_CAPTURE=1 saves review frames. Integer test timestamps and independent polling keep the controlled three-second tick exact. Repeat rollback with the V2.4 SaveSlot loaded from 98b5c0e on a separate test store.

## V2.6 · Research

Continue qa/payroll.mjs through lesson ten and both projects. Verify a mid-research reload, a scheduled break, cancelling the next debit and opening a scanner result without altering holdings. Compare the order symbol with the symbol portion of the scanner label. The label also contains a percentage. QA_CAPTURE=1 saves optional frames in /tmp.

## V2.7 · Expansion

Use node qa/rooms.mjs with port 4301 free. Verify lesson eleven, locked upper floor, closing without spending, purchasing each room, entering, cancelling a preview, buying an independent server, reloading, opening trading and returning to the assigned staff desk. QA_CAPTURE=1 saves local review frames.

## V2.8 · Headquarters

Continue the room test in the studio. Check the cost, cancel once, confirm tiers two through ten, change finish twice and reload at the top tier. Return to the starter suite and confirm the original room, finish and assignment. Check that only earned finishes appear and test the list on touch.

## V2.9 partial · Rendered self-funded company

After both production builds, run `node qa/company-render.mjs` with the optional Playwright dependency and a locally available Chromium (set `CHROME_PATH`). Use an isolated profile; the script seeds the deterministic `company('sara', .5)` result, not a player's save. The production site is served on loopback port 4302 (`QA_PORT` override); non-loopback requests are blocked. Default `QA_SCALE=0.45` / low graphics and `QA_SAMPLE_MS=2000`. Set `QA_CAPTURE=1` to save optional review frames. JSON sample measurements and captures go to ignored `.qa-output/` or an explicit `QA_OUTPUT`.

The test observes real animation callback intervals and counts WebGL2 draw calls without changing the simulation clock. Compare the fresh 1280×720 starter with each room in the self-funded tier-ten fixture, then verify actual room travel, individual finish changes, portfolio, reload, trading, payroll and backup. Verify every room at 1280×720 desktop and emulated 360×740 portrait / 667×375 landscape. Use `QA_SCALE=1` in a controlled low-load environment for a separate native-scale software pass. Actual GPU, physical touch, sustained movement, memory growth and cloud benchmarks are different tests.

On 28 December 2026, all three full-company browser layouts passed using Windows Chrome headless forced to SwiftShader, 0.45 scale and low graphics. Fresh starter 36.4 frame callbacks/s; furnished desktop 26.1–27.5, emulated portrait 38.2–41.3, emulated landscape 36.2–39.2. p95 frame interval 50 ms furnished desktop and 33.4 ms emulated touch. Two-second instrumented samples only, with actual WebGL draw calls across all rooms. No GPU or physical performance claims. 64 Node tests, standalone and portal builds, and the existing room, payroll/research and team/tutorial scripts passed on fixed output. The original missing-favicon console 404 was reproduced and fixed; no gameplay source changed. See CURRENT_PROGRESS.md for remaining checks.

## V2.9 partial · Founder geometry verification

The original founder had many separately drawn rigid pieces attached to moving pivots. To reproduce the before/after comparison, use two isolated checkouts: baseline commit 66261d0 and the patched commit. Copy only `qa/founder-render.mjs` into the baseline checkout, install the optional Playwright dependency in each checkout, and build each standalone target. Run `node qa/founder-render.mjs` on each, with the same Chromium binary and `QA_SCALE=0.45`. Give each distinct `QA_OUTPUT` paths; the default is ignored `.qa-output/founder`. The script forces software WebGL and uses a disposable profile, deterministic market noise and fixed animation timestamps. It counts WebGL draw calls, exact submitted triangle counts and live array/index buffer allocation requests, and saves screenshots of ten fixed poses. It is not a wall-time benchmark. `QA_MAX_DRAWS=115` is an optional regression guard for the current patched fixture.

Compare the two outputs with `python qa/compare-founder.py BEFORE AFTER` (optional Pillow dependency). Use the same browser/renderer/scale on both sides so tiny raster rounding differences are the only allowed visual deviations. On 28 December, all ten exact triangle and draw-reduction assertions passed: fresh 68→20 calls, full company low 106→58, full company standard shadows 209→113. Six captures were pixel-identical and the remainder differed by only 4–7 pixels in 186,624, max delta 13. Buffer request count fell by 164; requested attribute/index storage grew 163,080 bytes. These are WebGL buffer requests, not actual VRAM or whole-app memory.

Reran 64 unit tests, both production builds, `qa/company-render.mjs` (all three layouts), `qa/office.mjs` (both layouts) and `qa/motion.mjs` (all three layouts). All passed. Real-time short SwiftShader diagnostics were mixed, not proof of an FPS gain. No physical device, native GPU or sustained movement/memory sign-off.

## V2.9 partial — 2026-12-28 — Executable trading order ticket

The supplied reference 19 depicts a dedicated order-execution column. The previous screen showed one ambiguous quantity estimate, particularly in Max mode. The new compact buy/sell cards display the actual executable share count, gross quote, cash after order (including tutorial reward when applicable) and realized sale P/L. Invalid/insufficient orders show an unavailable state, with no newly invented economy data. The read-only preview and trade execution share validation and integer basis allocation; no save-format or economy changes. The desktop cards sit side by side on shorter displays, while the portrait layout scrolls with large retained Buy/Sell targets. No artwork, audio, packages or external media added.

66 Node tests passed (including preview nonmutation, execution equivalence and rejection), TypeScript and both production builds passed. Actual isolated Chrome software-WebGL trading flow at 1100×675 desktop and 667×375 touch, including resized 360×740, 1024×768 and 800×450: invalid and oversized amounts, Max, keyboard navigation, buy/sell preview, guide, report, trade history and installation passed. Real desktop and portrait screenshots inspected. Repeated both desktop and touch trading paths using the locally simulated CrazyGames SDK and verified save isolation. Test-only fixtures, no actual player saves or portal traffic. The native RTX diagnostic from previous checkpoint remains valid for that exact checkpoint: 180 seconds total; 45.9–55.2% lower draw calls, equal triangles, no measured FPS gain at apparent scheduler cap. V2.9 remains partial pending actual device/user acceptance, not another milestone or a performance sign-off. No public deployment.

Files: index.html, src/main.ts, src/market.ts, src/style.css, tests/market.mjs, qa/trading.mjs; docs. No removals. Next verify actual-person touch portrait and landscape flow, sustained device memory/frame pacing and first-session clarity before V3.0.

## V2.9 partial — 2026-12-28 — Recruitment budget preview

Reference 21 inspires selected candidate details and a dedicated budget row, but not its placeholder department counts, skill percentages or unsupported training buttons. Candidate selection now previews cash remaining after hiring, the real first-shift wage, net sales after wage at full morale (10 ticks) and the cash needed for the first wage. A hire can be affordable while its optional first shift is not; the quote uses the same hireIssue and shiftQuote rules including the monitor reserve. A blocked hire shows unavailable cash and the existing reason; no staff seat is invented. Selection is read-only; assignment remains explicit. The panel hides the preview once hired, and the existing paid-shift/research tabs remain authoritative. No economy or save-format changes, asset/audio changes or packages.

68 Node tests passed; two new tests check non-mutation, actual hire and first-shift equivalence and the reserve/affordability distinction. Both TypeScript production builds passed. Actual isolated Chrome software-WebGL hands-on tutorial and hire/assignment/reload/workstation-move/trading passed at 1100×675 desktop and 360×740 touch, with candidate selection by keyboard and touch. Initial 568×320 layout exposed an off-screen Hire action; compact horizontal details were corrected and the final checks passed at 320×568, 568×320, 667×375 and 800×450. Desktop and portrait/landscape screenshots inspected. Separate payroll, research, auto-break, cancellation and reload regression passed at 1100×675, 568×320 and 360×740; trading preview/regression passed at 1100×675 and 667×375 touch. Actual phone/user acceptance, wider sustained device testing and V2.9 completion remain pending. No portal, publication or real saves.

Files: src/staff.ts, src/team.ts, index.html, src/style.css, tests/staff.mjs, qa/team.mjs and documentation. No removals. Next assess first-session playability and physical touch/low-memory devices before V3.0.

## V2.9 partial - 2026-12-28 - Placement diagnostics

Reference 20 shows a construction grid and a selected-object placement panel. The existing design already had real pricing, rotation, preview tint and confirmation, but every geometry rejection said the same generic message and only the anchor tile was shown. Both footprint tiles now appear in the live selected-object label, with the rotated endpoint or outside-room indication. The preview reports the actual failed existing rule: reserved or occupied tile, room boundary, entrance/founder/chair clearance or blocked desk aisle. The validation function returns a reason and save validation retains its boolean wrapper. The purchase uses the same result; cash and monitor-reserve checks remain unchanged. No new economy, capacity, rendering, assets, save format or controls. No removals.

70 Node tests and both TypeScript production builds passed. An isolated differential diagnostic against the exact previous develop navigation implementation matched all 214,272 single-item and two-item fixtures (including three single-item founder states). Actual Chrome software-WebGL office QA passed at desktop 1100x675 and emulated touch 667x375, including the blocked placement message and disabled confirmation, rotation with both tiles named, keyboard/touch, cancellation, purchase, relocation, restored layout and trading. The active preview and Place action fit at 320x568, 360x740, 1024x768, 640x320 and 568x320 through four rotations with a disposable save. Inspected desktop and landscape blocked screens and portrait valid workstation screen. Repeated team/tutorial/hire/assignment/reload/trading at 1100x675 and 360x740; trading order preview at 1100x675 and 667x375 passed. No actual phone/human usability, hardware timing or portal tests; no deployment. V2.9 stays partial.

Files: src/navigation.ts, src/main.ts, src/market.ts, tests/placement.mjs, tests/furnishings.mjs, qa/office.mjs and documentation. Next: physical touch and actual-player first session checks, then representative device memory/frame pacing before advancing the milestone.

