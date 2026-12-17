// Keeps the game on this iPad (localStorage). Only this file knows the format.
const KEY = "khang-adventure";
const VERSION = 3;

// When the format changes: raise VERSION and add a step here, from the old version to the next.
const upgrades = {
  // Version 2 (2026-12-17): stronger spells and gear.
  1: (old) => ({ ...old, version: 2, adventure: { ...old.adventure, ranks: {}, gear: { owned: {}, worn: {}, misses: 0 } } }),
  // Version 3 (2026-12-17): moves with mana, staffs with an element. Points come back to be spent again; staffs keep their element.
  2: (old) => {
    const staffs = { "water-staff": "water", "ember-staff": "fire", "whirl-staff": "wind", "moss-staff": "earth" };
    const owned = ["earth", ...Object.keys(staffs).filter((id) => id in old.adventure.gear.owned).map((id) => staffs[id])]
      .map((element, i) => ({ id: i + 1, slot: "staff", set: "fox", element }));
    return { ...old, version: 3, adventure: { ...old.adventure, mana: 10, ranks: {}, gear: { owned, worn: { staff: 1 }, misses: 0, older: old.adventure.gear } } };
  },
};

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
