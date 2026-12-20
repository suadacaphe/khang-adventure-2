// Keeps the game on this iPad (localStorage). Only this file knows the format.
import { fromOldMemory } from "./word-memory.js";
const KEY = "khang-adventure";
const VERSION = 6;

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
  // Version 4 (2026-12-17): hats, coats and charms, all with a set, an element and a grade. Finds from version 2 come back as these.
  3: (old) => {
    const { owned, worn, misses, older } = old.adventure.gear, things = owned.map((item) => ({ ...item, grade: 0 })), wornNow = { ...worn };
    const now = {
      "drop-coat": ["body", "slime", "water", 0], "fox-scarf": ["charm", "fox", "fire", 0], "acorn-charm": ["charm", "squirrel", "wind", 0], "spike-armor": ["body", "hedgehog", "earth", 1],
      "bat-cloak": ["body", "bat", "wind", 0], "wind-bell": ["charm", "bat", "wind", 1], "mushroom-hat": ["hat", "mushroom", "earth", 0], "ember-web": ["charm", "spider", "fire", 1],
    };
    for (const name of Object.keys(older?.owned ?? {}).filter((one) => now[one])) {
      const [slot, set, element, grade] = now[name], id = Math.max(0, ...things.map((item) => item.id)) + 1;
      things.push({ id, slot, set, element, grade });
      wornNow[slot] ??= id;
    }
    return { ...old, version: 4, adventure: { ...old.adventure, gear: { owned: things, worn: wornNow, misses } } };
  },
  // Version 5 (2026-12-17): gold, potions and the shop.
  4: (old) => ({ ...old, version: 5, adventure: { ...old.adventure, trade: null } }),
  // Version 6 (2026-12-18): spaced repetition. A word he got right last time starts one box up.
  5: (old) => {
    const { memory, ...rest } = old.adventure;
    return { ...old, version: 6, adventure: { ...rest, words: fromOldMemory(memory) } };
  },
};

/** A saved game from its text, brought up to this version; null when it is not one. */
function read(text) {
  try {
    let saved = JSON.parse(text);
    while (saved && upgrades[saved.version]) saved = upgrades[saved.version](saved);
    const whole = saved?.version === VERSION && saved.adventure?.level >= 1 && Array.isArray(saved.story?.flags);
    return whole ? saved : null;
  } catch { return null; }
}

/** Returns the saved game, or null when there is none (or it cannot be read). */
export function loadGame() {
  try { return read(localStorage.getItem(KEY)); } catch { return null; }
}

/** The last save as the text of a file (the game saves itself; this is a copy to keep elsewhere). null when there is none. */
export function exportGame() {
  const saved = loadGame();
  return saved && { text: JSON.stringify(saved), level: saved.adventure.level };
}

/** Reads a file made by exportGame. Returns the game (to be kept with keepImported), or null when it is not one. */
export const readImported = read;

let replaced = false; // a game from a file waits for the page to start again: the game left on screen must not save over it

/** Puts a game read from a file in place of the one on this iPad. */
export function keepImported(saved) {
  try { localStorage.setItem(KEY, JSON.stringify(saved)); replaced = true; return true; } catch { return false; }
}

/** Bố's notebook page on Khang's iPad: puts its list of words Khang knows into the game kept here, nothing else. */
export function keepKnownWords(known, listed) {
  const saved = loadGame();
  if (!saved) return false;
  Object.assign(saved.adventure.words, { known: [...known], listed: [...listed] });
  try { localStorage.setItem(KEY, JSON.stringify(saved)); return true; } catch { return false; }
}

/** game = { zone, at, rest, lanterns, adventure, story }. Returns false when the browser refuses (private window, full).
 *  lanterns (2026-12-18) is missing in older saves: main.js fills it in, so VERSION stays. */
export function saveGame(game) {
  if (replaced) return false;
  try { localStorage.setItem(KEY, JSON.stringify({ version: VERSION, ...game })); return true; } catch { return false; }
}
