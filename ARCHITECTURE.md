# Browser architecture

Use TypeScript, Vite and Three.js with a relative-path production build. Separate the simulation from drawing, input, DOM interface and storage. Apply purchases to one validated game state, then refresh the view. Avoid coupling prices to frame rate. Release resources on district transitions. Introduce a physics engine only when movement or vehicles need it.

## Performance

Load the office first. Stream distant areas, reuse geometry and materials, cap pixel ratio and limit dynamic lights. Prefer baked shading, simplified distant buildings and compressed GLB assets. Keep the UI legible at native CSS resolution. Develop with keyboard, pointer and touch from the first room.

## Persistence

Use a versioned payload and validate before applying. Save after trades, purchases and milestones. Preserve unreadable or newer data during recovery. Test schema upgrades on old fixtures. Keep development browser storage separate from the CrazyGames SDK implementation. Initialize the platform provider before loading gameplay. Re-read active progress on account changes.

No secret keys or external financial feeds. Keep reference images outside public assets. A multiplayer backend is outside the first milestone.
