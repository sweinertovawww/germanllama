/**
 * Shows a new version of the site as soon as it can be done without interrupting a game.
 *
 * The service worker serves the stored copy first and downloads a new version in the
 * background. When it is ready, the page reloads itself: right away if the visitor has not
 * touched it yet, otherwise when they move to another page (see applyPendingUpdate).
 */
const LONG_BREAK_MS = 30 * 60 * 1000;
const RELOAD_KEY = "gl_reloaded_at";
const RELOAD_PAUSE_MS = 60 * 1000;

let updateReady = false;
let touched = false;

/** Called on every page change inside the app. */
export function applyPendingUpdate(): void {
  if (updateReady) window.location.reload();
}

export function watchForUpdates(): void {
  // After a release the old files are gone from the server, so an open old page may fail to load a game.
  window.addEventListener("vite:preloadError", () => {
    if (!navigator.onLine) return;
    try {
      if (Date.now() - Number(sessionStorage.getItem(RELOAD_KEY)) < RELOAD_PAUSE_MS) return;
      sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    } catch {
      return;
    }
    window.location.reload();
  });

  if (!("serviceWorker" in navigator)) return;
  const worker = navigator.serviceWorker;

  const touch = () => { touched = true; };
  window.addEventListener("pointerdown", touch);
  window.addEventListener("keydown", touch);

  // The very first visit also gets a service worker, but the page is already up to date then.
  let controlled = worker.controller !== null;
  worker.addEventListener("controllerchange", () => {
    if (!controlled) {
      controlled = true;
      return;
    }
    updateReady = true;
    if (!touched) applyPendingUpdate();
  });

  // Phones keep tabs open for days without loading them again, so look for a new version on return.
  let hiddenAt = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      hiddenAt = Date.now();
      return;
    }
    if (hiddenAt && Date.now() - hiddenAt > LONG_BREAK_MS) {
      touched = false;
      if (updateReady) {
        applyPendingUpdate();
        return;
      }
    }
    worker.getRegistration().then((r) => r?.update()).catch(() => undefined);
  });

  const register = () => { worker.register("/sw.js", { scope: "/" }).catch(() => undefined); };
  if (document.readyState === "complete") register();
  else window.addEventListener("load", register);
}
