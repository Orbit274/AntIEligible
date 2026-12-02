import { useEffect, useRef } from "react";

/**
 * Saves the data whenever its content changes. The first data it gets is only
 * remembered for comparison, so opening the page never saves anything.
 * @param data : memoized JSON data, or null to wait (e.g. in the middle of a drag)
 * @param save : function that stores the data, the same one on every render
 */
export default function useSaveOnChange(data, save) {
  const lastSnapshot = useRef(null);

  useEffect(() => {
    if (data === null) return;
    const snapshot = JSON.stringify(data);
    const hasChanged =
      lastSnapshot.current !== null && lastSnapshot.current !== snapshot;
    lastSnapshot.current = snapshot;
    if (hasChanged) save(data);
  }, [data, save]);
}
