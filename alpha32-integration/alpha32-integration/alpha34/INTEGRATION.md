# Alfa 34 integration notes

## Purpose

Alfa 34 adds a small, transport-independent revisioned room-state layer. It can be called by a future adapter built on the Alfa 33 transport.

## Basic flow

1. Create one `createRoomState` instance per joined room using the same initial public game state.
2. When an authoritative game action produces a new state, call `commit(nextState, expectedRevision)`.
3. Publish the returned snapshot through the existing room transport using `makeRoomStateMessage`.
4. On receipt, validate the envelope with `readRoomStateMessage`, then pass its snapshot to `applySnapshot`.
5. Treat `REVISION_CONFLICT`, `STALE_OR_DUPLICATE`, and invalid messages as non-success; request a fresh authoritative snapshot when needed.

## Important limits

- This is a client-side synchronization primitive, not an authority or security boundary.
- It does not authenticate players, authorize turns, persist state, or resolve simultaneous commands on a server.
- Do not publish secret mayor plans or private player data in the shared state.
- The current lobby files and Supabase SQL are intentionally not changed by this package.
- Real two-device integration still requires wiring these functions into the existing Alfa 33 transport and testing against the actual Supabase project.
