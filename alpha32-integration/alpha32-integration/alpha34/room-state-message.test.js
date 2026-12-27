import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRoomStateMessage, readRoomStateMessage } from '../src/room-state-message.js';

test('encodes and decodes a room snapshot message', () => {
  const msg = makeRoomStateMessage({ roomId: 'ABCD', revision: 3, state: { turn: 2 } }, 'm-1');
  const decoded = readRoomStateMessage(msg, 'ABCD');
  assert.equal(decoded.valid, true);
  assert.deepEqual(decoded.snapshot, { roomId: 'ABCD', revision: 3, state: { turn: 2 } });
});

test('rejects wrong room and malformed message', () => {
  const msg = makeRoomStateMessage({ roomId: 'ABCD', revision: 0, state: {} }, 'm-2');
  assert.equal(readRoomStateMessage(msg, 'WXYZ').valid, false);
  assert.equal(readRoomStateMessage({ ...msg, revision: -1 }, 'ABCD').valid, false);
});
