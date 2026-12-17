// Keeps the game on this iPad (localStorage). Only this file knows the format.
const KEY = "khang-adventure";
const VERSION = 5;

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
