import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/** Navigation state set by the homepage "Hrát!" button and the game links on profession pages. */
export interface FromHomeState {
  fromHome: true;
}

function isFromHome(state: unknown): state is FromHomeState {
  return typeof state === "object" && state !== null && (state as { fromHome?: unknown }).fromHome === true;
}

/**
 * When a game page is opened from the homepage "Hrát!" button, the professions
 * and level are already chosen, so skip the game's own lobby and start right away.
 * The flag is cleared afterwards, so a reload or "back" shows the lobby again.
 */
export function useAutoStartFromHome(start: () => void, enabled = true): void {
  const location = useLocation();
  const navigate = useNavigate();
  const done = useRef(false);
  useEffect(() => {
    if (!enabled || done.current || !isFromHome(location.state)) return;
    done.current = true;
    start();
    navigate(location.pathname + location.search, { replace: true, state: null });
  }, [enabled, start, location, navigate]);
}
