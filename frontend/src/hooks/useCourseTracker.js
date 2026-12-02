import { useCallback, useMemo, useState } from "react";
import {
  loadSavedTracker,
  saveTracker,
  toSavedTracker,
} from "../storage/trackerStorage";
import useSaveOnChange from "./useSaveOnChange";

/**
 * The sidebar's completed and in-progress courses, restored from localStorage
 * on the first render and saved together whenever either one changes.
 */
export default function useCourseTracker() {
  const [savedTracker] = useState(loadSavedTracker);
  const [completedCourses, setCompletedCourses] = useState(
    savedTracker.completedCourses,
  );
  const [inprogressCourses, setInprogressCourses] = useState(
    savedTracker.inprogressCourses,
  );

  const trackerToSave = useMemo(
    () => toSavedTracker({ completedCourses, inprogressCourses }),
    [completedCourses, inprogressCourses],
  );
  useSaveOnChange(trackerToSave, saveTracker);

  // Shows what is in localStorage now, and returns it
  const reloadTracker = useCallback(() => {
    const tracker = loadSavedTracker();
    setCompletedCourses(tracker.completedCourses);
    setInprogressCourses(tracker.inprogressCourses);
    return tracker;
  }, []);

  return {
    completedCourses,
    setCompletedCourses,
    inprogressCourses,
    setInprogressCourses,
    reloadTracker,
  };
}
