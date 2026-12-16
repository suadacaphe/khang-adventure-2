// Battle rules only: no screen, no storage.
// One round = the hero's turn:    offerSpells() -> castSpell(element) -> answer(wordId)
//         then, if he was right, his friends: friendAttack(friend)
//         then the monster's turn: monsterAttack(), unless the hero just won.

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * words = the ones that get asked; allWords = where wrong answers come from.
 * wordArmor = { layers, damageShare }: the first words guard the monster until each is answered right.
 * friendShare = a friend's damage as a share of the hero's.
 * hero.hp = full HP; hero.currentHp = HP at the start (HP is kept between battles), full if missing.
 */
export function createBattle({ words, allWords = words, hero, monster, matchups, wordArmor = { layers: 0, damageShare: 1 }, friendShare = 0 }) {
  const state = { heroHp: Math.min(hero.hp, hero.currentHp ?? hero.hp), monsterHp: monster.hp, question: null, missed: [], caught: [], armorWords: words.slice(0, wordArmor.layers) };
  const power = (element) => matchups[element][monster.element];
  const elements = [...new Set(words.map((w) => w.element))];
  const pairs = elements.flatMap((a, i) => elements.slice(i + 1).map((b) => [a, b]));
  // Only offer pairs where one spell is better, so the choice always matters.
  const choices = pairs.filter(([a, b]) => power(a) !== power(b));
  const decks = {};

  function offerSpells() {
    if (monster.spells?.length === 2) return shuffle(monster.spells); // a fixed pair, e.g. for the first lesson
    const options = choices.length ? choices : pairs;
    return shuffle(options[Math.floor(Math.random() * options.length)]);
  }

  // Every word of an element comes up once before any repeats.
  // Later phases can pick words by how well the boy remembers them here.
  function pickWord(element) {
    if (!decks[element]?.length) {
      decks[element] = shuffle(words.filter((w) => w.element === element));
      const deck = decks[element];
      if (deck.length > 1 && deck[deck.length - 1] === state.question?.word) deck.reverse();
    }
    return decks[element].pop();
  }

  function castSpell(element) {
    const word = state.armorWords[0] || pickWord(element); // a missed armor word is asked again
    const distractors = shuffle(allWords.filter((w) => w !== word)).slice(0, 3);
    state.question = {
      word,
      element,
      promptType: Math.random() < 0.5 ? "vi" : "hint_en",
      options: shuffle([word, ...distractors]),
    };
    return state.question;
  }

  /** A right answer hits the monster. A wrong one misses. */
  function answer(wordId) {
    const { word, element } = state.question;
    const correct = wordId === word.id;
    const multiplier = power(element);
    const armored = state.armorWords.length > 0;
    const damage = correct ? Math.round(hero.damage * multiplier * (armored ? wordArmor.damageShare : 1)) : 0;
    const armorBroken = armored && correct;
    if (armorBroken) state.armorWords.shift();
    state.monsterHp = Math.max(0, state.monsterHp - damage);
    const list = correct ? state.caught : state.missed;
    if (!list.includes(word)) list.push(word);
    return { correct, damage, multiplier, armorBroken, word, outcome: state.monsterHp === 0 ? "win" : null };
  }

  /** A friend ({ element }) helps after a right answer. It never breaks armor: only words do. */
  function friendAttack({ element }) {
    const multiplier = power(element);
    const armored = state.armorWords.length > 0;
    const damage = Math.max(1, Math.round(hero.damage * friendShare * multiplier * (armored ? wordArmor.damageShare : 1)));
    state.monsterHp = Math.max(0, state.monsterHp - damage);
    return { damage, multiplier, outcome: state.monsterHp === 0 ? "win" : null };
  }

  function monsterAttack() {
    state.heroHp = Math.max(0, state.heroHp - monster.attack);
    return { damage: monster.attack, outcome: state.heroHp === 0 ? "lose" : null };
  }

  return { state, offerSpells, castSpell, answer, friendAttack, monsterAttack };
}
