// Khang's progress: HP, XP, level, and which words he knows. Rules only: no screen, no storage.
import { shuffle } from "./battle.js";

export function createAdventure({ config, monsters, words }) {
  const { heroStats, levels, healing, monsterTiers } = config;
  const hero = { level: 1, xp: 0, hp: heroStats.hp }; // xp = since the last level up
  const memory = {}; // word id -> { seen, missed: was the last answer wrong }
  let walked = 0;

  const fullHp = () => heroStats.hp + levels.hp * (hero.level - 1);
  const damage = () => heroStats.damage + levels.damage * (hero.level - 1);
  const xpNeeded = () => levels.firstLevelXp + levels.extraXpPerLevel * (hero.level - 1);
  const heal = (amount) => { hero.hp = Math.min(fullHp(), hero.hp + amount); };

  /** Everything about a monster: its tier, then what the story changes. */
  function monster(id) {
    const own = monsters[id];
    return { ...monsterTiers[own.tier], ...own, id, sprite: own.sprite ?? id };
  }

  /** Words for one battle, hardest first (word armor takes the first ones). */
  function battleWords() {
    const { perElement, missedFirst } = config.words;
    const seen = (w) => memory[w.id]?.seen ?? 0;
    const missed = (w) => Boolean(memory[w.id]?.missed);
    const chosen = Object.keys(config.elements).flatMap((element) => {
      const own = shuffle(words.filter((w) => w.element === element));
      const again = own.filter(missed).slice(0, missedFirst);
      const rest = own.filter((w) => !again.includes(w)).sort((a, b) => seen(a) - seen(b));
      return [...again, ...rest].slice(0, perElement);
    });
    return shuffle(chosen).sort((a, b) => missed(b) - missed(a));
  }

  function remember(word, correct) {
    memory[word.id] = { seen: (memory[word.id]?.seen ?? 0) + 1, missed: !correct };
  }

  /** After a won battle. Returns how many levels he went up. */
  function win(xp) {
    const before = hero.level;
    hero.xp += xp;
    while (hero.xp >= xpNeeded()) { hero.xp -= xpNeeded(); hero.level++; }
    if (hero.level > before) hero.hp = fullHp(); else heal(Math.round(fullHp() * healing.afterWin));
    return hero.level - before;
  }

  function walk(pixels) {
    walked += pixels / config.world.tileSize;
    const points = Math.floor(walked / healing.tilesPerHp);
    walked -= points * healing.tilesPerHp;
    heal(points);
  }

  return {
    toSave: () => ({ ...hero, memory }),
    load({ level, xp, hp, memory: known }) {
      Object.assign(hero, { level, xp });
      hero.hp = Math.min(fullHp(), Math.max(1, hp));
      Object.assign(memory, known);
    },
    hero, memory, fullHp, damage, xpNeeded, monster, battleWords, remember, win, walk,
    rest: () => { hero.hp = fullHp(); },
    isTired: () => hero.hp < fullHp() * healing.tiredBelow,
  };
}
