# Browser architecture

Use TypeScript, Vite and Three.js with a relative-path production build. Separate the simulation from drawing, input, DOM interface and storage. Apply purchases to one validated game state, then refresh the view. Avoid coupling prices to frame rate. Release resources on district transitions. Introduce a physics engine only when movement or vehicles need it.

## Performance

Load the office first. Stream distant areas, reuse geometry and materials, cap pixel ratio and limit dynamic lights. Prefer baked shading, simplified distant buildings and compressed GLB assets. Keep the UI legible at native CSS resolution. Develop with keyboard, pointer and touch from the first room.

## Persistence

Use a versioned payload and validate before applying. Save after trades, purchases and milestones. Preserve unreadable or newer data during recovery. Test schema upgrades on old fixtures. Keep development browser storage separate from the CrazyGames SDK implementation. Initialize the platform provider before loading gameplay. Re-read active progress on account changes.

No secret keys or external financial feeds. Keep reference images outside public assets. A multiplayer backend is outside the first milestone.

## V1.1 save compatibility

SaveSlot reads the original single game, envelope 2 and envelope 3. Writes use envelope 3. The inner game retains version 1. Market version 2 extends the original three issuers to twelve by appending positions. Never reorder them. Preserve the previous snapshot before writing. Test both upgraded and fresh saves.

## V1.4 · Market format 3

The market clock determines phase and shock duration. Store the selected event index so reload cannot draw another story. Keep the eight event definitions in their existing order. Old games resume on their saved tick with no shock until the next scheduled draw. Reject out-of-window events and unknown market versions.

## V1.5 · Market format 4

Persist signed realized profit and nonnegative dividends in cents. Keep the latest 40 buys, sells and dividend payments in chronological order. A record stores tick, issuer index, kind, share count, per-share cents and sale profit. Existing saves lack historical trades, so new counters start at zero on migration. Current holdings, cost basis and cash remain unchanged.

## V1.6 · Market format 5

The guided flag belongs to the saved office. Migration enables hints for unstarted offices and leaves players who already traded in control. Tutorial progress uses the existing objective counter, so hiding or resuming instructions never changes cash, inventory or rewards.

## V1.8 · Save provider selection

Boot resolves a provider before importing the game. Portal mode waits up to 12 seconds for the SDK and initialization. A failed load, disabled Data or a write failure offers reload or session play. It never redirects a portal office to standalone storage. On an account transition the old adapter refuses queued writes and the page reloads to read the active profile. Guest transfer and logout are handled by the SDK. SaveSlot still owns migration, validation, conflict checks and recovery.

## V2.1 · Layout and paths

Market format 6 adds a layout array to existing offices. A placement stores an item kind, the world coordinates of its first tile center and a clockwise quarter turn. Coordinates are derived from a ground-plane ray. A preview never enters game state. Validation checks the grid, fixed furnishings, reserved approach, founder, spawn and a traversable route to the desk. The same footprint expands into navigation obstacles and path corners. The planter is a single movable item made of batched source geometry.

## V2.2 · Multiple office items

Market format 7 keeps envelope 3 and migrates validated format 6 planters without a charge. Older clients treat format 7 as future data. For a code rollback use an isolated origin or a copy of a matching earlier save. Never downgrade a live save by editing the version. Each item kind identifies one owned object in the starter suite. A preview replaces only that kind in a temporary layout. Revalidate when confirming, then replace the layout and debit cash together. Check both footprint cells, the founder and spawn routes, and the workstation chair approach. Use chairApproach for later staff assignment.

## V2.3 · Recruitment and teaching

Market format 8 adds employee, either null or a candidate ID and an assigned boolean. Format 7 imports without staff. Preserve the guide choice. Hiring requires the workstation and assignment refers to that unique item, so moving it changes the seat location without a second fee. The tutorial derives its current chapter from the opening goals, desk context, layout and employee. Browsing pages never changes simulation state or pays a reward. Keep the existing save envelope, backup and newer-version protection.

## V2.4 · Employee motion

StaffMotion owns the visual clock, route and chair transition. Only a committed layout or assignment change can replan. The planner prefers a wide path around the founder and falls back to a nearby reachable start on constrained layouts. The employee is hidden while previewing furniture. On confirmation a blocked origin is replaced by a clear entry. Cancellation preserves the previous pose. The animation never changes the format 8 employee or earns cash. Loaded assignments resume seated.

Vite separates the Three.js core and renderer for caching between game updates. Both are required to play. Keep all generated chunks together.

## V2.5 · Payroll persistence

Market format 9 adds a payroll record to envelope 3 games. Format 8 hires migrate with 100 morale and no schedule. Persist the shift count, cumulative sales in cents, ticks remaining, renewal choice and morale. Validate against the assigned role and completed tick count. Derive cumulative wages from the immutable role terms and shift count. Preserve those terms or migrate historical wages explicitly before changing rates. The payroll clock runs once after equipment income per market tick. Dev's minute forecast runs the same calculation on a copy.

## V2.6 · Research

Market format 10 adds a completed project count, the remaining ticks in the next project and the automatic break choice. Migrate existing payroll with no automatic breaks. A renewing schedule with zero work remaining is valid only on an unlocked break below full morale. Stop clears both permissions. The forecast copies both records and reuses the live payroll rules. The market scanner reads quote history without ever calling trade.

## V2.7 · Room boundaries

Market format 11 persists a room index and ordered annex and studio layouts. Keep layout as the starter suite for recruitment and the original desk. roomLayout selects the visited plan for placement, drawing and collision. Use layouts for asset totals and income. All rooms share the validated 8 × 6 shell, spawn and founder terminal. Only the starter suite renders the employee. The other rooms reuse the engine and lazily build batched trim.

## V2.8 · Headquarters

Format 12 adds hq.tier and a three-entry list of unlocked finish selections. Format 11 starts at tier one. All rooms share one license income stream and capital value. Tier is one-based. Finish indices are zero-based. A preview never mutates the game. Confirm checks the expected previous tier, eligibility and cash again. Rendering uses lazy shared batches for trim and toggles earned pins.

## V2.9 founder rigid batching

Merge only opaque primitives with matching material properties apart from color, preserving vertex normals, indices and the source material lighting. Transform geometry into the original animation group's local coordinates, not world coordinates. Keep head, torso, each eye, calf and arm pivot independently animated. Do not merge across those moving joints; torso batching selects only direct mesh children. Duplicate geometry can be disposed after a successful merge because the founder creates unique primitives; shared source materials must not be disposed. The camera, navigation, visual clock and simulation are unchanged.
