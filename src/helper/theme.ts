import { flushSync } from "react-dom";

/** Class that turns off every CSS transition while the theme switches. */
const THEME_SWITCHING_CLASS = "theme-switching";

let isTransitionRunning = false;

/**
 * Whether a theme crossfade is still running. The View Transition overlay
 * blocks clicks on the toggle until then, but keyboard shortcuts get through.
 */
export const isThemeTransitionRunning = () => isTransitionRunning;

/**
 * Runs a theme change as one crossfade instead of letting every element animate
 * its colors on its own transition (`transition-colors`, `transition-all`,
 * ...), which makes the switch look staggered.
 *
 * CSS transitions are turned off for the duration, and the update is flushed
 * synchronously inside a View Transition so the old and new snapshots each have
 * a single theme. Without View Transition support, or when the user prefers
 * reduced motion, the theme switches instantly.
 *
 * @param update The state change that switches the theme. It is flushed with
 *   `flushSync`, so `ThemeProvider` applies the `.dark` class before it
 *   returns.
 */
export const runThemeTransition = (update: () => void) => {
  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  root.classList.add(THEME_SWITCHING_CLASS);

  const removeSwitchingClass = () => {
    // Wait a frame so the browser has applied the new colors without
    // transitions before they are turned back on.
    requestAnimationFrame(() => root.classList.remove(THEME_SWITCHING_CLASS));
  };

  if (prefersReducedMotion || !("startViewTransition" in document)) {
    flushSync(update);
    removeSwitchingClass();
    return;
  }

  isTransitionRunning = true;
  const transition = document.startViewTransition(() => flushSync(update));
  void transition.finished.finally(() => {
    isTransitionRunning = false;
    removeSwitchingClass();
  });
};
