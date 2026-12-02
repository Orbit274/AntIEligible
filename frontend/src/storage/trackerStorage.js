import {
  TRACKER_KEY,
  hasSavedData,
  loadData,
  saveData,
} from "./expiringItems";

// Skips anything that isn't a pair, since new Map() throws on those
function toMap(entries) {
  return new Map(Array.isArray(entries) ? entries.filter(Array.isArray) : []);
}

/**
 * A Map can't be stored as JSON directly, so each is saved as [courseId, label] pairs.
 * @returns the tracker in the shape it is saved in
 */
export function toSavedTracker({ completedCourses, inprogressCourses }) {
  return {
    completed: [...completedCourses],
    inprogress: [...inprogressCourses],
  };
}

/**
 * Saves the tracker. An empty one can replace a saved tracker but never creates one,
 * so clearing the page after expiration doesn't save anything.
 * @param savedTracker : what toSavedTracker returns
 */
export function saveTracker(savedTracker) {
  const isEmpty =
    savedTracker.completed.length === 0 && savedTracker.inprogress.length === 0;
  if (isEmpty && !hasSavedData(TRACKER_KEY)) return;
  saveData(TRACKER_KEY, savedTracker);
}

/** @returns the saved course Maps, both empty when nothing is saved */
export function loadSavedTracker() {
  const savedTracker = loadData(TRACKER_KEY);
  return {
    completedCourses: toMap(savedTracker?.completed),
    inprogressCourses: toMap(savedTracker?.inprogress),
  };
}
