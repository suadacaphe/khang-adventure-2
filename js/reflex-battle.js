// The quick battle at a lantern in the fog: Khang alone, a clock on every question, no moves to choose. Rules only: no screen, no storage.
// Right answers in a row climb the ladder: his 1st, 2nd, 3rd, 4th move, then Tiếng Vọng. A wrong or late one: the monster strikes and he starts at the 1st again.
// Damage, healing and guards are those of battle.js. Numbers in data/config.json, "fogLantern".
import { createBattle, shuffle } from "./battle.js";

/** rules = config.fogLantern; hero, moves, matchups, armorRules, echoes as in battle.js. */
export function createReflexBattle({ words, allWords, hero, monster, moves, matchups, armorRules, echoes, rules }) {
  const quick = Object.fromEntries(Object.entries(moves).map(([id, move]) => [id, { ...move, mana: 0, burn: 0 }])); // free, and no slow fire
  const element = hero.elements.reduce((best, own) => (matchups[own][monster.element] > matchups[best][monster.element] ? own : best));
  const known = Object.keys(quick).filter((id) => quick[id].element === element && hero.power[id]);
  const called = Object.keys(hero.echoes ?? {}).filter((id) => echoes.list[id]);

  /** What a right answer does after so many in a row: { move } or { echo: true }, and its place on the ladder. */
  function stepAt(streak) {
    const over = streak - known.length;
    if (over >= 0 && called.length && over % rules.echoEvery === 0) return { echo: true, place: known.length };
    const place = Math.min(streak, known.length - 1);
    return { move: known[place], place };
  }

  // The monster lasts `rights` right answers in a row, whatever his level and gear; a better element makes it shorter.
  const strength = ({ move, echo }) => (echo ? echoes.power * Math.max(...called.map((id) => hero.echoes[id])) : quick[move].power * hero.power[move]);
  let hp = 0;
  for (let i = 0; i < rules.rights; i++) hp += hero.damage * strength(stepAt(i));
  const foe = { ...monster, hp: Math.round(hp) };

  function ask(word) {
    const prompt = Math.random() < 0.5 ? "en" : "vi"; // short ones only: he has a few seconds
    const others = shuffle(allWords.filter((w) => w.id !== word.id && w.vi !== word.vi)).slice(0, 3);
    return { word, stage: prompt === "en" ? 1 : 2, prompt, options: shuffle([word, ...others]) };
  }
  const battle = createBattle({ words, allWords, hero: { ...hero, currentHp: hero.hp, mana: 0, mostMana: 0 }, monster: foe, matchups, moves: quick, perRight: 0, armorRules, echoes, ask });
  battle.useElement(element);
  foe.attack = (hero.hp * rules.missShare) / battle.armorTimes(); // his armor counts already: so many misses and he is down
  let streak = 0, best = 0, step = null;

  return {
    battle, foe,
    ladder: { moves: known, echo: called.length > 0 },
    best: () => best,
    /** The next question: { question, seconds, streak, move or echo (the id a right answer casts), place }. */
    next() {
      step = stepAt(streak);
      const echo = step.echo ? called[Math.floor(Math.random() * called.length)] : null;
      const question = echo ? battle.castEcho(echo) : battle.castMove(step.move);
      return { question, streak, move: step.move, echo, place: step.place, seconds: Math.max(rules.seconds[1], rules.seconds[0] - rules.fasterBy * streak) };
    },
    /** wordId = what he chose, null = too late. Gives the result of battle.js. */
    answer(wordId) {
      const result = battle.answer(wordId);
      streak = result.correct ? streak + 1 : 0;
      best = Math.max(best, streak);
      return result;
    },
    strike: () => battle.monsterAttack(),
  };
}
