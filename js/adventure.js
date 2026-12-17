// Khang's progress: HP, mana, XP, level, the moves he learned, and which words he knows. Rules only: no screen, no storage.
import { shuffle } from "./battle.js";

export function createAdventure({ config, monsters, words, gear, trade }) {
  const { heroStats, levels, healing, monsterTiers, learning, moves, mana } = config;
  const hero = { level: 1, xp: 0, hp: heroStats.hp, mana: mana.most }; // xp = since the last level up
  const memory = {}; // word id -> { seen, missed: was the last answer wrong }
  const movesOf = (element) => Object.keys(moves).filter((id) => moves[id].element === element); // in the order he learns them
  const ranks = Object.fromEntries(Object.keys(moves).map((id) => [id, 0])); // 0 = not learned, 1 = learned, more = made stronger
  for (const element in config.elements) ranks[movesOf(element)[0]] = 1;
  let walked = 0;

  const fullHp = () => heroStats.hp + levels.hp * (hero.level - 1) + gear.bonus("body");
  const mostMana = () => mana.most + gear.bonus("hat");
  const damage = () => heroStats.damage + levels.damage * (hero.level - 1);
  const power = (id) => (1 + learning.damage * (Math.max(1, ranks[id]) - 1)) * (1 + gear.power(moves[id].element)); // a move that is not learned yet counts as just learned
  const place = (id) => movesOf(moves[id].element).indexOf(id);
  const isLearned = (id) => ranks[id] > 0;
  /** Points he put into a move so far. */
  const spent = (id) => (isLearned(id) ? learning.learn[place(id)] + learning.raise * (ranks[id] - 1) : 0);
  const points = () => learning.pointsPerLevel * (hero.level - 1) - Object.keys(ranks).reduce((sum, id) => sum + spent(id), 0);
  /** Points for the next step of a move, or null: as strong as it gets, or the move before it is not learned yet. */
  function costOf(id) {
    if (isLearned(id)) return ranks[id] <= learning.mostRaises ? learning.raise : null;
    return isLearned(movesOf(moves[id].element)[place(id) - 1]) ? learning.learn[place(id)] : null;
  }
  const canImprove = (id) => costOf(id) !== null && costOf(id) <= points();
  const xpNeeded = () => levels.firstLevelXp + levels.extraXpPerLevel * (hero.level - 1);
  const heal = (amount) => { hero.hp = Math.min(fullHp(), hero.hp + amount); };

  /** Khang as a battle needs him (see battle.js). */
  function fighter() {
    return {
      hp: fullHp(), currentHp: hero.hp, mana: hero.mana, mostMana: mostMana(), damage: damage(), element: gear.wearing("staff").element, armor: gear.armor(),
      power: Object.fromEntries(Object.keys(ranks).filter(isLearned).map((id) => [id, power(id)])),
    };
  }

  /** Other things on: other full HP and mana, and he never has more than that. */
  function changeGear(change) {
    change();
    hero.hp = Math.min(hero.hp, fullHp());
    hero.mana = Math.min(hero.mana, mostMana());
  }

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

  function rest() { hero.hp = fullHp(); hero.mana = mostMana(); }

  /** After a won battle. Returns how many levels he went up. */
  function win(xp) {
    const before = hero.level;
    hero.xp += xp;
    while (hero.xp >= xpNeeded()) { hero.xp -= xpNeeded(); hero.level++; }
    if (hero.level > before) rest();
    else { heal(Math.round(fullHp() * healing.afterWin)); hero.mana = Math.min(mostMana(), hero.mana + mana.afterWin); }
    return hero.level - before;
  }

  function walk(pixels) {
    walked += pixels / config.world.tileSize;
    const gained = Math.floor(walked / healing.tilesPerHp);
    walked -= gained * healing.tilesPerHp;
    heal(gained);
  }

  return {
    toSave: () => ({ ...hero, memory, ranks, gear: gear.toSave(), trade: trade.toSave() }),
    load({ level, xp, hp, mana: left, memory: known, ranks: raised, gear: things, trade: deals }) {
      Object.assign(hero, { level, xp });
      gear.load(things);
      trade.load(deals);
      for (const id in ranks) ranks[id] = raised[id] ?? ranks[id];
      hero.mana = Math.min(mostMana(), left);
      hero.hp = Math.min(fullHp(), Math.max(1, hp));
      Object.assign(memory, known);
    },
    hero, memory, ranks, gear, trade, fullHp, damage, power, points, movesOf, isLearned, costOf, canImprove, fighter, changeGear, mostMana, xpNeeded,
    /** Learns a move, or makes a known one stronger. */
    improve: (id) => { if (canImprove(id)) ranks[id]++; },
    canImproveAny: () => Object.keys(ranks).some(canImprove),
    friendShare: () => config.friends.damageShare,
    monster, battleWords, remember, win, walk,
    rest,
    /** A potion on the map (in battle: drink in battle.js). */
    drink(id) {
      const { heal: share = 0, mana: more = 0 } = trade.usePotion(id);
      heal(Math.round(fullHp() * share));
      hero.mana = Math.min(mostMana(), hero.mana + more);
    },
    isTired: () => hero.hp < fullHp() * healing.tiredBelow,
  };
}
