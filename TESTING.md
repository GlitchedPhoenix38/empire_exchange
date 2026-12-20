# QA checklist

Log actual tests per version in CHANGELOG.md. Separate automated checks, emulation, real hardware and CrazyGames preview results.

1. Clean install and production build. Serve the output under a nested path. Check for missing assets and script errors.
2. Test desktop keyboard and mouse, 800×450 iframe, 844×390 and 667×375 touch, tablet, orientation changes and paused tabs. Verify simultaneous movement and interaction, safe areas, readable numbers and reachable close controls.
3. Buy, sell, partially sell, reject overdrafts, cancel placement and check net worth. Test repeated input, zero cash, loss recovery, duplicate rewards and progression beyond initial objectives.
4. Reload after changes. Exercise malformed, newer and previous saves, storage failure, account switches and device handoff.
5. Check visual scale against 03, 09, 17–20. Measure frame rate during motion, memory growth and first playable download. Target 60 FPS desktop and 30 FPS mobile. Verify Chrome, Edge, iOS Safari, Android and a 4 GB Chromebook when available.
6. Follow CRAZYGAMES.md before release. Never report emulation as physical device testing.
