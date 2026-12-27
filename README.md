# Empire Exchange

Build a trading firm in Aurelia City. Begin with $1,000, an aging computer and a rented office. Read company news, place a trade, then turn profits into workstations, a team and a headquarters visible across the bay. All prices and companies are fictional.

**V2.9 partial · Company progression QA (V2.8 gameplay)** — Walk to your desk, trade twelve fictional stocks and buy a second monitor. Reach $2,000 net worth to complete all four opening goals. Standalone progress stays on the current browser origin. The wider city remains planned.

The game imports V0.1 saves automatically. If recovery appears, choose the previous backup or play without saving. Close other tabs before reloading a conflict. Reload discards unsaved actions.

Your character turns with movement, bends at the knees and settles into an idle pose when you stop.

Switch between Follow and Overview, drag the room to rotate and scroll to zoom. Tap the floor to walk around furniture.

Click or tap either monitor to walk over and open trading in one action. The monitor tracks your last selected stock during the session.

Press P or select Portfolio to see your holdings, open gains and losses and desk equipment. Press C to switch camera.

Use Sprint on touch or hold Shift to move faster. Tap the mission heading to collapse or expand it.

Pause to toggle sound effects or switch to low graphics. Both settings stay on this browser.

For large balances, open Portfolio to see the exact amount.

The terminal shows the most recent 24 moves. A simulated trading day lasts 40 market updates.

News can move the other companies in the same sector. Existing portfolios gain the nine new companies with zero shares.

Choose a preset or type a whole number of shares. Max uses cash for purchases and the current position for sales.

In trading, select 3s, 9s or 18s to group tick prices into rolling candles.

Select the news under the candles to see the current market phase, sector exposure and time remaining. Pick any affected symbol to review its price before trading.

Choose Trading activity from the terminal or Portfolio to see the last 40 trades and dividends. Realized gains and dividend totals begin with V1.5. Daily dividends reduce the share price by the same amount.

Follow the gold outline or choose Guide to see your next step. The twelve lessons cover finding the desk, buying, selling, installing the monitor, furnishing the suite, hiring, assigning a desk, reaching $2,000, running payroll, funding research, expanding the office and upgrading headquarters. Choose Explain during the trading guide for examples using your current position. The tutorial pauses the market while you read. Back and Next only browse. My step returns to the current task.

Skip guide turns off hints. Open Pause to resume them or choose Tutorial to review any lesson, even after completing the goals.

If you run out of trading capital, open Recovery contract at the desk. Match an invoice total for free to cover the current shortfall. You can retry without a penalty.

The standard build saves in this browser. For portal testing, npm run build:crazygames creates dist-crazygames with the CrazyGames Data provider. See CRAZYGAMES.md for the remaining private preview checks.

Choose Office or press B to inspect the floor grid. Choose Furnish and pick an item. Tap or click a tile, or use the arrow keys to move the preview. Use Rotate or R to turn it. Keep the gold ring in front of the workstation chair clear. A red preview means the placement is unavailable. Place confirms the displayed price and saves the layout. Cancel or Escape discards the preview. Choose Done or press Escape again to return. Market time continues while planning.

The suite holds one workstation ($350), server ($180), file cabinet ($90) and free planter. The server adds $3 every three active seconds. The workstation has a live display and one staff seat. Paid items appear in Portfolio. The office reserves $350 cash for the second monitor until you install it. Choose an owned item under Furnish to move it for free.

### Hire and assign

Choose Office → Team or press T. If the room has no workstation, choose Plan workstation, position it and confirm Place. Reopen Team, select a candidate and review the fee. The starter suite allows one permanent hire. Use Assign desk to activate the report, either immediately or after a reload. Close Team to see your hire walk to the chair and start work. Moving the workstation keeps its assigned employee. Watch the selected quote for a raised hand after a rise or a slump after a drop of 1.2% or more. A new supply event draws their attention. Reloading an assigned save resumes seated.

| Candidate | One-time fee | Report in Team |
|---|---:|---|
| Leo Thorne | $120 | How many companies rose on the last move |
| Sara Kim | $180 | Largest holding and its share of current investments |
| Dev Patel | $150 | Next active minute of office income at the current rate |

Hiring reduces cash and net worth. Reports remain free. Paid work is optional and never trades your holdings.

### Run payroll

In Team, review the wage and net earnings before choosing Start. A shift pays sales on ten market ticks. Wages come out immediately. Repeat is off by default. If enabled it prepays another shift at the end of each one. Select Stop after shift to finish the paid time and rest. Renewal stops below 30 morale or when cash cannot cover the next wage and any monitor reserve. See Portfolio for cumulative sales and wages. Payroll pauses with the market.

### Research and automatic breaks

After starting your first paid shift, open Team → Research. The $140 Market scanner takes six active ticks. It lists the biggest percentage move, flags moves of 2% or more and lets you inspect the stock from the trading desk headline. You still place every order yourself.

The $225 Shift planner takes another ten ticks. In Shifts, choose Repeat and Auto breaks before starting. Your colleague rests after finishing a shift at 70 morale or below. At 100, work restarts with a new wage if affordable. Use Cancel restart during the break to stop it.

### Expand the office

After installing the monitor and completing both projects, open Office → Rooms or press F. Buy the $600 Operations annex before the $1,200 Sky studio upstairs. Choose Enter to travel for free. Each room has a trading desk and space for a separate server, file cabinet and planter. Your employee stays in the starter suite. Reloading opens the room you last visited.

### Headquarters

Choose Office → Rooms → Headquarters after buying both rooms. Upgrade previews the next company license and Confirm pays for it. Each of nine upgrades raises base income and adds a brass pin and a room finish. Choose any unlocked finish to redecorate the room you are visiting for free. All ten tiers share the original staff seat.

## Play locally

Use Node.js 22.14+ or 24 with npm, and a WebGL 2 browser. Download or clone the source and extract it first. On Windows double-click `play-game.bat` for the local development server. Alternatively run the following from the repository root.

```sh
npm ci
npm run dev
```

Open the printed local URL. For a release build run `npm run build` then `npm run preview`. Run `npm test` for economy and save checks. The first install needs internet access.

- Move with WASD, arrows, touch joystick or a tap on the floor. Press E or choose Walk to desk to approach. Use E or Trade again when nearby.
- Select a company, choose a quantity, buy and sell. Max uses available cash for purchases or your full holding for sales. Market prices continue to tick during trading. After your first sale, buy the $350 monitor upgrade from the terminal.
- Escape closes a panel or opens pause. The pause button stops market activity. No offline income.

## Continue development

Development takes place on [develop](https://github.com/GlitchedPhoenix38/empire_exchange/tree/develop). See the [latest development handoff](https://github.com/GlitchedPhoenix38/empire_exchange/blob/develop/AI_HANDOFF.md) before continuing work.

## Project guide

- [Roadmap](ROADMAP.md) and [change history](CHANGELOG.md)
- [Game design](GAME_DESIGN.md) and [economic rules](ECONOMY.md)
- [Reference gallery](references/README.md), [art direction](VISUAL_GUIDELINES.md) and [asset sources](ASSET_LICENSES.md)
- [Architecture](ARCHITECTURE.md), [testing](TESTING.md), [known issues](KNOWN_ISSUES.md) and [CrazyGames release checks](CRAZYGAMES.md)
- [Contributor instructions](AGENTS.md) and [handoff for this branch](AI_HANDOFF.md)

The original 2D experiment predates this repository. This project starts with a new 3D browser implementation for desktop and touch devices. Game features in the design documents are planned until recorded in the changelog.
