import { ROOM_EVENTS, validateRoomMessage } from './room-protocol.js';

/**
 * Supabase Realtime broadcast adapter. Authentication and authorization must
 * be enforced by Supabase policies/server-side game logic, not by this client.
 */
export class RoomTransport {
  #client;
  #channel = null;
  #roomCode = null;
  #handlers = new Map();
  #status = 'closed';

  constructor(supabaseClient) {
    if (!supabaseClient || typeof supabaseClient.channel !== 'function') {
      throw new TypeError('A Supabase client with channel() is required');
    }
    this.#client = supabaseClient;
  }

  get status() { return this.#status; }
  get roomCode() { return this.#roomCode; }

  async connect(roomCode) {
    if (typeof roomCode !== 'string' || !/^[A-Z0-9]{4,12}$/.test(roomCode)) {
      throw new TypeError('roomCode must be 4–12 uppercase letters/numbers');
    }
    await this.disconnect();
    this.#roomCode = roomCode;
    const channel = this.#client.channel(`room:${roomCode}`, {
      config: { broadcast: { self: false, ack: true }, presence: { key: 'player' } }
    });
    channel.on('broadcast', { event: ROOM_EVENTS.COMMAND }, payload => this.#dispatch(ROOM_EVENTS.COMMAND, payload));
    channel.on('broadcast', { event: ROOM_EVENTS.SNAPSHOT }, payload => this.#dispatch(ROOM_EVENTS.SNAPSHOT, payload));
    this.#channel = channel;
    const result = await channel.subscribe(status => { this.#status = status; });
    if (result === 'CHANNEL_ERROR' || result === 'TIMED_OUT') {
      this.#status = result;
      throw new Error(`Realtime subscription failed: ${result}`);
    }
    return this;
  }

  on(event, handler) {
    if (![ROOM_EVENTS.COMMAND, ROOM_EVENTS.SNAPSHOT].includes(event)) throw new TypeError('Unsupported room event');
    if (typeof handler !== 'function') throw new TypeError('handler must be a function');
    const set = this.#handlers.get(event) ?? new Set();
    set.add(handler);
    this.#handlers.set(event, set);
    return () => set.delete(handler);
  }

  async sendCommand(command) {
    return this.#send(ROOM_EVENTS.COMMAND, command, 'command');
  }

  async sendSnapshot(snapshot) {
    return this.#send(ROOM_EVENTS.SNAPSHOT, snapshot, 'snapshot');
  }

  async #send(event, data, type) {
    if (!this.#channel || this.#status !== 'SUBSCRIBED') throw new Error('Room transport is not subscribed');
    const message = { ...data, type, roomCode: this.#roomCode };
    const valid = validateRoomMessage(message, type);
    if (!valid.valid) throw new TypeError(valid.reason);
    const result = await this.#channel.send({ type: 'broadcast', event, payload: message });
    if (result !== 'ok') throw new Error(`Realtime send failed: ${String(result)}`);
    return { sent: true, messageId: message.messageId };
  }

  #dispatch(event, payload) {
    const message = payload?.payload ?? payload;
    const type = event === ROOM_EVENTS.COMMAND ? 'command' : 'snapshot';
    if (!validateRoomMessage(message, type).valid || message.roomCode !== this.#roomCode) return;
    for (const handler of this.#handlers.get(event) ?? []) handler(message);
  }

  async disconnect() {
    if (this.#channel) await this.#client.removeChannel(this.#channel);
    this.#channel = null;
    this.#roomCode = null;
    this.#status = 'closed';
  }
}
