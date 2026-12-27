const PRIVATE_KEYS = new Set([
  'secretPlan', 'mayorPlan', 'privatePlan', 'privatePairings', 'privateAssignments'
]);

/** Return a copy with known secret planning fields removed recursively. */
export function redactPrivateSnapshot(value) {
  if (Array.isArray(value)) return value.map(redactPrivateSnapshot);
  if (value === null || typeof value !== 'object') return value;
  const clean = {};
  for (const [key, child] of Object.entries(value)) {
    if (!PRIVATE_KEYS.has(key)) clean[key] = redactPrivateSnapshot(child);
  }
  return clean;
}

/** Accept only snapshots newer than the currently applied revision. */
export function acceptSnapshot(currentRevision, incoming) {
  if (!Number.isSafeInteger(currentRevision) || currentRevision < 0) {
    throw new TypeError('currentRevision must be a non-negative safe integer');
  }
  if (!incoming || !Number.isSafeInteger(incoming.revision) || incoming.revision < 0) {
    return { accepted: false, reason: 'INVALID_REVISION', revision: currentRevision };
  }
  if (incoming.revision <= currentRevision) {
    return { accepted: false, reason: 'STALE_OR_DUPLICATE', revision: currentRevision };
  }
  return {
    accepted: true,
    reason: 'NEWER_REVISION',
    revision: incoming.revision,
    snapshot: redactPrivateSnapshot(incoming.snapshot)
  };
}
