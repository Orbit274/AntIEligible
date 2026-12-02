import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  deleteExpiredItems,
  isExpiringKey,
  renewItems,
} from "../storage/expiringItems";

// Checked against the clock this often, since one long timer would pause while the computer sleeps
const CHECK_INTERVAL_MS = 5000;

/**
 * Restarts the saved data's two days on every visit and page switch, and
 * deletes it once they run out, even while the page stays open.
 * @param reloadSavedData : memoized function that makes the page show what is
 * in localStorage now, called after the saved data was deleted
 */
export default function useSavedDataExpiration(reloadSavedData) {
  const { pathname } = useLocation();

  useEffect(() => {
    if (deleteExpiredItems()) reloadSavedData();
    else renewItems();
  }, [pathname, reloadSavedData]);

  useEffect(() => {
    function checkExpiration() {
      if (deleteExpiredItems()) reloadSavedData();
    }

    // Another tab deleted the saved data, so this one must not keep showing it
    function handleStorage(event) {
      if (isExpiringKey(event.key) && event.newValue === null) {
        reloadSavedData();
      }
    }

    // The browser's back/forward buttons can bring back a frozen page without loading it again
    function handlePageShow(event) {
      if (!event.persisted) return;
      deleteExpiredItems();
      renewItems();
      reloadSavedData();
    }

    const interval = setInterval(checkExpiration, CHECK_INTERVAL_MS);
    document.addEventListener("visibilitychange", checkExpiration);
    window.addEventListener("focus", checkExpiration);
    window.addEventListener("storage", handleStorage);
    window.addEventListener("pageshow", handlePageShow);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", checkExpiration);
      window.removeEventListener("focus", checkExpiration);
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, [reloadSavedData]);
}
