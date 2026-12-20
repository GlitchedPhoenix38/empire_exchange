# CrazyGames release checks

Target Basic Launch first. Recheck official guidance before submission.

- [Technical requirements](https://docs.crazygames.com/requirements/technical/) · Aim below 15 MB initial and 150 MB total. Limits currently 50 MB initial, 20 MB initial for mobile homepage eligibility, 250 MB total and 1,500 files. Without SDK the total counts as initial. Use relative URLs and measure first playable load.
- [Gameplay](https://docs.crazygames.com/requirements/gameplay/) · Direct onboarding, legible responsive controls, PEGI 12 suitability, no cross-promotion or custom fullscreen control. Test audio interruption and mute. No Basic Launch ads.
- [Data SDK](https://docs.crazygames.com/sdk/data/) · Enable the appropriate Progress Save option. Initialize first. Use the Data module for both guests and members on portal builds. Handle disabled module and failed loads without overwriting progress. Fire gameplayStart only once actually playable. Pair pause and resume lifecycle events.
- [Accounts](https://docs.crazygames.com/requirements/account-integration/) · Allow guests. Use platform identity without external login buttons. Test new and existing accounts, guest transfer, switching users and cross-device resume in preview.
- [Basic Launch](https://docs.crazygames.com/resources/basic-launch-metrics/) · Review conversion, play time, return rate and cover click-through. Use accurate covers. Keep private QA, submission and acceptance distinct.

Ship only production assets with index.html at archive root. Keep documentation, original concepts, tests, credentials and source tooling out. Record sizes, device checks, SDK results and remaining limitations before proposing publication.

## V1.8 · Two build targets

- Standalone builds use `npm run build` and write to dist. Only the standalone build uses browser storage for progress.
- For portal QA run `npm run build:crazygames`. Only the contents of dist-crazygames belong in the portal build. The entry point loads [HTML5 SDK v3](https://docs.crazygames.com/sdk/intro/) from CrazyGames. No SDK source is vendored.
- For a separately authorized private preview, select the Data Module option in Progress Save. Check returning and first-time guests, login with and without prior progress, account changes, server synchronization after a delay, SDK mute and pause/resume events. A successful Data write reports SDK acceptance. The SDK controls remote sync timing.
- [Data guidance](https://docs.crazygames.com/sdk/data/) describes the 1 MB aggregate limit. Count primary and previous together. The portal build uses SDK Data for both and stores only device preferences separately. The game has no previous portal release. Never import an unrelated standalone office into another player's account.
- The [Game module](https://docs.crazygames.com/sdk/game/) receives gameplay start after the first playable frame and resume, and stop during pause and save recovery. The trading terminal is playable. Hidden tabs suspend simulation without sending a separate focus event. Portal mute overrides the in-game toggle.
