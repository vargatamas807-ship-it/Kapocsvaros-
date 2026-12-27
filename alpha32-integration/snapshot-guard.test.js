import test from 'node:test';
import assert from 'node:assert/strict';
import { acceptSnapshot, redactPrivateSnapshot } from '../src/snapshot-guard.js';

test('accepts a newer snapshot and strips secret plans recursively', () => {
  const result = acceptSnapshot(2, { revision: 3, snapshot: {
    phase: 'discussion', mayorPlan: ['blue', 'orange'],
    players: [{ name: 'A', privatePairings: [1], score: 0 }]
  }});
  assert.equal(result.accepted, true);
  assert.deepEqual(result.snapshot, { phase: 'discussion', players: [{ name: 'A', score: 0 }] });
});

test('rejects duplicate and older revisions', () => {
  assert.equal(acceptSnapshot(4, { revision: 4, snapshot: {} }).reason, 'STALE_OR_DUPLICATE');
  assert.equal(acceptSnapshot(4, { revision: 3, snapshot: {} }).accepted, false);
});

test('rejects malformed revisions', () => {
  assert.equal(acceptSnapshot(0, { revision: -1, snapshot: {} }).reason, 'INVALID_REVISION');
  assert.throws(() => acceptSnapshot(-1, {}), TypeError);
});

test('redacts private keys in nested arrays and objects', () => {
  assert.deepEqual(redactPrivateSnapshot([{ secretPlan: 1, visible: { mayorPlan: 2, ok: true } }]), [{ visible: { ok: true } }]);
});
