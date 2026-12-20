# Start here · Empire Exchange V0.1

**Current working branch** · [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop) in GlitchedPhoenix38/empire_exchange. Check [latest handoff](https://github.com/GlitchedPhoenix38/empire_exchange/blob/develop/AI_HANDOFF.md) and recent commits. Read [AGENTS.md](AGENTS.md) before editing. V0.0 baseline is b7b007f. Resolve the current SHA from GitHub or git log. Continue existing code, maintaining the handoff and changelog in every version commit.

## Next task · V0.2

Harden state and saving. Extract a typed storage adapter from src/main.ts, preserve valid schema 1 saves under `empire-exchange:office`, add a version migration fixture and previous-good backup, test failed writes, corrupted primary, unknown future version and multiple tabs. Avoid overwriting a newer save. Add visible recovery choices. Keep the portal Data provider separate for V1.8. Test loading an existing upgraded office before and after changes.

Then improve the character to match [09](references/characters-and-assets/09-character-turnaround.webp) with idle movement, turn blending and better head/hair detail. Improve routing around furniture and the camera. The early V0.1 interactions preview future phases. Do not skip the unimplemented V0.2–0.9 work.

## What runs today

- `src/office.ts` renders a cutaway office, simple walk animation, furniture collisions and a visible second monitor. See references 03, 09, 17 and 18.
- `src/main.ts` handles movement, actions, dialogs, automatic local saves and chart drawing. `index.html` and `src/style.css` define the HUD and phone layout.
- `src/market.ts` contains three fictional stocks, weighted basis, four rewards, $350 equipment and $12 income per active three-second tick after purchase. The chart shows changes between successive quotes with decorative wicks. There is no real exchange feed.
- `tests/market.mjs` covers order rejection, partial sale, reload, bonus protection and invalid payloads. See README for commands.

## Verification and limits

V0.1 passed npm test (3), TypeScript and Vite build. Chromium WebGL 2 exercised 1200×700 keyboard, 844×390 emulated joystick and 667×375 emulated touch shortcut, trading, upgrade, reload and pause. Physical devices, Windows launcher, Safari and CrazyGames remain unverified. See KNOWN_ISSUES.md. No submission or deployment. No 3D assets are generated from the reference pixels.

Preserve all 24 references and the version history. Report GitHub links and verified changes in chat. Do not restart from the earlier 2D experiment. Keep main for tested checkpoints and develop for ongoing work.
