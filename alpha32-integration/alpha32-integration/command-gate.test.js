import test from "node:test";
import assert from "node:assert/strict";
import { createCommandEnvelope, validateCommandEnvelope } from "../src/command-gate.js";

const context = { roomId: "ROOM1", actorId: "P1", role: "host", currentRevision: 4 };
const valid = () => createCommandEnvelope({
  commandId: "CMD1", roomId: "ROOM1", actorId: "P1",
  type: "place_tile", expectedRevision: 4, payload: { x: 2, y: 3 }
});

test("accepts a valid command envelope", () => {
  assert.equal(validateCommandEnvelope(valid(), context).ok, true);
});

test("rejects a command for another room", () => {
  const cmd = valid(); cmd.roomId = "ROOM2";
  assert.equal(validateCommandEnvelope(cmd, context).code, "ROOM_MISMATCH");
});

test("rejects an actor mismatch", () => {
  const cmd = valid(); cmd.actorId = "P2";
  assert.equal(validateCommandEnvelope(cmd, context).code, "ACTOR_MISMATCH");
});

test("rejects a stale revision", () => {
  const cmd = valid(); cmd.expectedRevision = 3;
  assert.equal(validateCommandEnvelope(cmd, context).code, "STALE_REVISION");
});

test("rejects player-only attempt to start game", () => {
  const cmd = valid(); cmd.type = "start_game";
  assert.equal(validateCommandEnvelope(cmd, { ...context, role: "player" }).code, "HOST_ONLY_COMMAND");
});

test("rejects missing required fields", () => {
  const cmd = valid(); delete cmd.commandId;
  assert.equal(validateCommandEnvelope(cmd, context).code, "MISSING_FIELD");
});

test("rejects malformed payload", () => {
  const cmd = valid(); cmd.payload = null;
  assert.equal(validateCommandEnvelope(cmd, context).code, "INVALID_PAYLOAD");
});

test("does not mutate the caller payload", () => {
  const cmd = valid();
  const result = validateCommandEnvelope(cmd, context);
  result.command.payload.x = 99;
  assert.equal(cmd.payload.x, 2);
});

test("rejects invalid roles", () => {
  assert.equal(validateCommandEnvelope(valid(), { ...context, role: "admin" }).code, "INVALID_ROLE");
});

test("rejects invalid revision values", () => {
  const cmd = valid(); cmd.expectedRevision = 1.5;
  assert.equal(validateCommandEnvelope(cmd, context).code, "INVALID_REVISION");
});
