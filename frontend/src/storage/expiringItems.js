// The saved graph and course tracker, deleted together after two days without use.
// Each is stored as { data, startedAt, expiresAt } (times in milliseconds), and
// every renewal gives all the items that exist the same dates.
import { readJSON, removeItem, writeJSON } from "./localStore";

// Bump the version when the saved shape changes, so old data is ignored
export const GRAPH_KEY = "antieligible.graph.v2";
export const TRACKER_KEY = "antieligible.courseTracker.v1";
const EXPIRING_KEYS = [GRAPH_KEY, TRACKER_KEY];

const LIFETIME_MS = 2 * 24 * 60 * 60 * 1000;

function createLifetime() {
  const startedAt = Date.now();
  return { startedAt, expiresAt: startedAt + LIFETIME_MS };
}

function readExpiringItem(key) {
  const item = readJSON(key, null);
  return Number.isFinite(item?.expiresAt) ? item : null;
}

function renewItem(key, lifetime) {
  const item = readExpiringItem(key);
  if (item) writeJSON(key, { ...item, ...lifetime });
}

function hasExpired() {
  const expirations = EXPIRING_KEYS.map(readExpiringItem)
    .filter((item) => item !== null)
    .map((item) => item.expiresAt);
  // The dates only differ when a write failed; the latest one is the last use
  return expirations.length > 0 && Math.max(...expirations) <= Date.now();
}

export function isExpiringKey(key) {
  return EXPIRING_KEYS.includes(key);
}

export function hasSavedData(key) {
  return readExpiringItem(key) !== null;
}

/** @returns the data saved under the key, or null when there is none */
export function loadData(key) {
  return readExpiringItem(key)?.data ?? null;
}

/** Restarts the two days for every item that exists; never creates one. */
export function renewItems() {
  // Expired items are waiting to be deleted, so they must not be renewed
  if (hasExpired()) return;
  const lifetime = createLifetime();
  EXPIRING_KEYS.forEach((key) => renewItem(key, lifetime));
}

/** Saves the data and restarts the two days for every item that exists. */
export function saveData(key, data) {
  // The page is still showing the expired data, so it must not be saved again
  if (hasExpired()) return;
  const lifetime = createLifetime();
  writeJSON(key, { data, ...lifetime });
  EXPIRING_KEYS.filter((otherKey) => otherKey !== key).forEach((otherKey) =>
    renewItem(otherKey, lifetime),
  );
}

/** @returns whether the items had expired and were deleted */
export function deleteExpiredItems() {
  if (!hasExpired()) return false;
  EXPIRING_KEYS.forEach(removeItem);
  return true;
}
