import test from 'node:test';
import assert from 'node:assert/strict';
import { createRoomState } from '../src/room-state.js';

test('commit increments revision and returns isolated snapshots', () => {
  const room = createRoomState({ roomId: 'ABCD', initialState: { turn: 1 } });
  const result = room.commit({ turn: 2 });
  assert.equal(result.committed, true);
  assert.equal(result.current.revision, 1);
  result.current.state.turn = 99;
  assert.equal(room.snapshot().state.turn, 2);
});

test('rejects stale snapshot and revision conflict', () => {
  const room = createRoomState({ roomId: 'ABCD', initialState: { turn: 1 } });
  room.commit({ turn: 2 });
  assert.equal(room.applySnapshot({ roomId: 'ABCD', revision: 1, state: { turn: 8 } }).reason, 'STALE_OR_DUPLICATE');
  assert.equal(room.commit({ turn: 3 }, 0).reason, 'REVISION_CONFLICT');
});

test('rejects invalid room or state', () => {
  const room = createRoomState({ roomId: 'ABCD', initialState: { turn: 1 }, validateState: s => Number.isInteger(s.turn) });
  assert.equal(room.applySnapshot({ roomId: 'OTHER', revision: 1, state: { turn: 2 } }).reason, 'INVALID_SNAPSHOT');
  assert.equal(room.commit({ turn: 'bad' }).reason, 'INVALID_STATE');
});
