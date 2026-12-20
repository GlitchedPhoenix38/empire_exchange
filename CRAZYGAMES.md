# CrazyGames release checks

Target Basic Launch first. Recheck official guidance before submission.

- [Technical requirements](https://docs.crazygames.com/requirements/technical/) · Aim below 15 MB initial and 150 MB total. Limits currently 50 MB initial, 20 MB initial for mobile homepage eligibility, 250 MB total and 1,500 files. Without SDK the total counts as initial. Use relative URLs and measure first playable load.
- [Gameplay](https://docs.crazygames.com/requirements/gameplay/) · Direct onboarding, legible responsive controls, PEGI 12 suitability, no cross-promotion or custom fullscreen control. Test audio interruption and mute. No Basic Launch ads.
- [Data SDK](https://docs.crazygames.com/sdk/data/) · Enable the appropriate Progress Save option. Initialize first. Use the Data module for both guests and members on portal builds. Handle disabled module and failed loads without overwriting progress. Fire gameplayStart only once actually playable. Pair pause and resume lifecycle events.
- [Accounts](https://docs.crazygames.com/requirements/account-integration/) · Allow guests. Use platform identity without external login buttons. Test new and existing accounts, guest transfer, switching users and cross-device resume in preview.
- [Basic Launch](https://docs.crazygames.com/resources/basic-launch-metrics/) · Review conversion, play time, return rate and cover click-through. Use accurate covers. Keep private QA, submission and acceptance distinct.

Ship only production assets with index.html at archive root. Keep documentation, original concepts, tests, credentials and source tooling out. Record sizes, device checks, SDK results and remaining limitations before proposing publication.
