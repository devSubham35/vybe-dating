import { useEffect } from "react";

export function useRecheckSessionOnRestore() {
  useEffect(() => {
    // A browser history restore can skip the server-side session check.
    function recheck(event: PageTransitionEvent) {
      if (event.persisted) location.reload();
    }
    window.addEventListener("pageshow", recheck);
    return () => window.removeEventListener("pageshow", recheck);
  }, []);
}
