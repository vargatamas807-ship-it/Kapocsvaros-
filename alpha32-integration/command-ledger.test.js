import test from 'node:test';
import assert from 'node:assert/strict';
import { CommandLedger } from '../src/command-ledger.js';

test('runs a command once and returns the stored result for duplicates', () => {
  const ledger = new CommandLedger();
  let calls = 0;
  const first = ledger.run('cmd-1', () => ++calls);
  const second = ledger.run('cmd-1', () => ++calls);
  assert.deepEqual(first, { duplicate: false, result: 1 });
  assert.deepEqual(second, { duplicate: true, result: 1 });
  assert.equal(calls, 1);
  assert.equal(ledger.size, 1);
});

test('validates command identifiers and operation', () => {
  const ledger = new CommandLedger();
  assert.throws(() => ledger.run('', () => 1), TypeError);
  assert.throws(() => ledger.run('x', 1), TypeError);
});
