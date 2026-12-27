const ALLOWED_ROLES = new Set(["host", "player"]);
const ID_RE = /^[A-Za-z0-9_-]{1,80}$/;

export function validateCommandEnvelope(envelope, context) {
  if (!envelope || typeof envelope !== "object" || Array.isArray(envelope)) {
    return { ok: false, code: "INVALID_ENVELOPE" };
  }
  if (!context || typeof context !== "object") {
    return { ok: false, code: "INVALID_CONTEXT" };
  }

  const required = ["commandId", "roomId", "actorId", "type", "expectedRevision", "payload"];
  for (const key of required) {
    if (!(key in envelope)) return { ok: false, code: "MISSING_FIELD", field: key };
  }

  if (![envelope.commandId, envelope.roomId, envelope.actorId, envelope.type].every(
    value => typeof value === "string" && ID_RE.test(value)
  )) return { ok: false, code: "INVALID_IDENTIFIER" };

  if (envelope.roomId !== context.roomId) return { ok: false, code: "ROOM_MISMATCH" };
  if (typeof context.actorId !== "string" || envelope.actorId !== context.actorId) {
    return { ok: false, code: "ACTOR_MISMATCH" };
  }
  if (!ALLOWED_ROLES.has(context.role)) return { ok: false, code: "INVALID_ROLE" };
  if (context.role === "player" && envelope.type === "start_game") {
    return { ok: false, code: "HOST_ONLY_COMMAND" };
  }
  if (!Number.isSafeInteger(envelope.expectedRevision) || envelope.expectedRevision < 0) {
    return { ok: false, code: "INVALID_REVISION" };
  }
  if (!Number.isSafeInteger(context.currentRevision) || context.currentRevision < 0) {
    return { ok: false, code: "INVALID_CONTEXT_REVISION" };
  }
  if (envelope.expectedRevision !== context.currentRevision) {
    return {
      ok: false,
      code: "STALE_REVISION",
      expected: context.currentRevision,
      received: envelope.expectedRevision
    };
  }
  if (!envelope.payload || typeof envelope.payload !== "object" || Array.isArray(envelope.payload)) {
    return { ok: false, code: "INVALID_PAYLOAD" };
  }

  return {
    ok: true,
    command: Object.freeze({
      commandId: envelope.commandId,
      roomId: envelope.roomId,
      actorId: envelope.actorId,
      type: envelope.type,
      expectedRevision: envelope.expectedRevision,
      payload: structuredClone(envelope.payload)
    })
  };
}

export function createCommandEnvelope({ commandId, roomId, actorId, type, expectedRevision, payload }) {
  return {
    commandId,
    roomId,
    actorId,
    type,
    expectedRevision,
    payload: payload ?? {}
  };
}
