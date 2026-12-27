import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomTransport } from '../src/room-transport.js';

function mockClient() {
  const listeners = new Map();
  const sent = [];
  const channel = {
    on(_kind, config, callback) { listeners.set(config.event, callback); return channel; },
    async subscribe(callback) { callback?.('SUBSCRIBED'); return 'SUBSCRIBED'; },
    async send(message) { sent.push(message); return 'ok'; }
  };
  return {
    sent, listeners,
    client: { channel: () => channel, async removeChannel() { return 'ok'; } }
  };
}

test('connects to a room and sends a command', async () => {
  const mock = mockClient();
  const transport = new RoomTransport(mock.client);
  await transport.connect('AB12');
  assert.equal(transport.status, 'SUBSCRIBED');
  const result = await transport.sendCommand({ messageId: 'message_1234', sentAt: 10, action: 'ready' });
  assert.equal(result.sent, true);
  assert.equal(mock.sent[0].event, 'kv:command');
});

test('receives valid commands and ignores another room', async () => {
  const mock = mockClient();
  const transport = new RoomTransport(mock.client);
  await transport.connect('AB12');
  let received = 0;
  transport.on('kv:command', () => received++);
  mock.listeners.get('kv:command')({ payload: { type: 'command', messageId: 'message_1234', roomCode: 'AB12', sentAt: 1 } });
  mock.listeners.get('kv:command')({ payload: { type: 'command', messageId: 'message_5678', roomCode: 'ZZ99', sentAt: 1 } });
  assert.equal(received, 1);
});

test('prevents sending before subscription', async () => {
  const mock = mockClient();
  const transport = new RoomTransport(mock.client);
  await assert.rejects(() => transport.sendCommand({ messageId: 'message_1234', sentAt: 1 }), /not subscribed/);
});

test('rejects invalid room codes', async () => {
  const mock = mockClient();
  const transport = new RoomTransport(mock.client);
  await assert.rejects(() => transport.connect('bad room'), /roomCode/);
});
