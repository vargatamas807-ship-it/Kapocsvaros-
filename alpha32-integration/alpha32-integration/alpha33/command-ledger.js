/** In-memory duplicate guard for a single process/session. Not a database ledger. */
export class CommandLedger {
  #results = new Map();

  run(commandId, operation) {
    if (typeof commandId !== 'string' || commandId.trim() === '') {
      throw new TypeError('commandId must be a non-empty string');
    }
    if (typeof operation !== 'function') throw new TypeError('operation must be a function');
    if (this.#results.has(commandId)) {
      return { duplicate: true, result: this.#results.get(commandId) };
    }
    const result = operation();
    this.#results.set(commandId, result);
    return { duplicate: false, result };
  }

  has(commandId) { return this.#results.has(commandId); }
  get size() { return this.#results.size; }
}
