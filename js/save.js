// Keeps the game on this iPad (localStorage). Only this file knows the format.
const KEY = "khang-adventure";
const VERSION = 1;

// When the format changes: raise VERSION and add a step here, e.g. 1: (old) => ({ ...old, version: 2, gold: 0 }).
const upgrades = {};

/** Returns the saved game, or null when there is none (or it cannot be read). */
export function loadGame() {
  try {
    let saved = JSON.parse(localStorage.getItem(KEY));
    while (saved && upgrades[saved.version]) saved = upgrades[saved.version](saved);
    const whole = saved?.version === VERSION && saved.adventure?.level >= 1 && Array.isArray(saved.story?.flags);
    return whole ? saved : null;
  } catch { return null; }
}

/** game = { zone, at, rest, adventure, story }. Returns false when the browser refuses (private window, full). */
export function saveGame(game) {
  try { localStorage.setItem(KEY, JSON.stringify({ version: VERSION, ...game })); return true; } catch { return false; }
}
