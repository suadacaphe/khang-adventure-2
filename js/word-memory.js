// Which words Khang knows: spaced repetition counted in battles, not days. Rules only: no screen, no storage.
// Each word climbs boxes 0..last. Box -> stage of the question (1 English -> pick Vietnamese, 2 Vietnamese -> pick English,
// 3 English hint -> pick English, 4 like 2 or 3 but with look-alike words) and how many battles until it is due again.
// Right when due: one box up. Wrong: one box down and due next battle. A box moves at most once per battle.
// Right in the last box: learned for good ("mastered"): a word badge, and from then on only a surprise check now and then.
import { shuffle } from "./battle.js";

/** words = [{ id, en, vi, hint_en }]; rules = config.words; groups = lists of look-alike word ids (data/words.json). */
export function createWordMemory({ words, rules, groups = [] }) {
  const { gaps, stages, perBattle, fewestPerBattle, newPerBattle, mostLearning, checkEvery, backTo, badgesPerPoint } = rules;
  const last = gaps.length - 1, firstLong = stages.indexOf(4); // from this box on a word comes back only now and then
  const byId = Object.fromEntries(words.map((w) => [w.id, w]));
  const lookAlike = Object.fromEntries(words.map((w) => [w.id, [...new Set(groups.filter((g) => g.includes(w.id)).flat())].filter((id) => id !== w.id && byId[id])]));
  const state = { battle: 0, badges: 0, points: 0, items: {}, days: {} }; // points = skill points bought with badges
  const item = (id) => (state.items[id] ??= { box: 0, due: 0, moved: -1, right: [0, 0, 0, 0], wrong: [0, 0, 0, 0] });
  const isSeen = (id) => Boolean(state.items[id]);
  const isMastered = (id) => Boolean(state.items[id]?.mastered);
  const isLearning = (id) => isSeen(id) && !isMastered(id);
  const stageOf = (id) => (isMastered(id) ? 4 : stages[state.items[id]?.box ?? 0]);
  const between = ([low, high]) => low + Math.floor(Math.random() * (high - low + 1));

  /** A new battle starts: the words to ask, in order (word armor takes the first ones). */
  function battleWords() {
    state.battle++;
    const now = state.battle, chosen = [];
    const add = (list) => { for (const w of list) if (chosen.length < perBattle && !chosen.includes(w)) chosen.push(w); };
    const learning = words.filter((w) => isLearning(w.id));
    add(learning.filter((w) => item(w.id).due <= now).sort((a, b) => item(a.id).box - item(b.id).box || item(a.id).due - item(b.id).due));
    add(shuffle(words.filter((w) => isMastered(w.id) && item(w.id).checkAt <= now)).slice(0, 1));
    const fresh = learning.filter((w) => item(w.id).box < firstLong).length; // words still met often: only so many at once
    add(words.filter((w) => !isSeen(w.id)).slice(0, Math.max(0, Math.min(newPerBattle, mostLearning - fresh))));
    add(learning.sort((a, b) => item(a.id).due - item(b.id).due));
    const fewest = Math.min(fewestPerBattle, perBattle);
    for (const list of [words.filter((w) => !isSeen(w.id)), shuffle(words.filter((w) => isMastered(w.id)))]) for (const w of list) if (chosen.length < fewest && !chosen.includes(w)) chosen.push(w);
    return chosen;
  }

  /** One word outside a battle (the forge): the most urgent one, without starting a battle. */
  function oneWord() {
    const learning = words.filter((w) => isLearning(w.id)).sort((a, b) => item(a.id).due - item(b.id).due);
    return learning[0] ?? words.find((w) => !isSeen(w.id)) ?? shuffle(words)[0];
  }

  /** A question for this word at its stage: { word, stage, prompt: "en" | "vi" | "hint_en", options }. Options show Vietnamese when prompt is "en". */
  function question(word, allWords = words) {
    const stage = stageOf(word.id), others = allWords.filter((w) => w.id !== word.id);
    let distractors = shuffle(others).slice(0, 3);
    if (stage === 4) {
      const near = shuffle(lookAlike[word.id].map((id) => byId[id]));
      distractors = [...near, ...distractors.filter((w) => !near.includes(w))].slice(0, 3);
    }
    const prompt = stage === 1 ? "en" : stage === 2 ? "vi" : stage === 3 ? "hint_en" : Math.random() < 0.5 ? "vi" : "hint_en";
    return { word, stage, prompt, options: shuffle([word, ...distractors]) };
  }

  /** After an answer at this stage. Returns { mastered: true } when the word is learned for good just now. */
  function answer(word, correct, stage = stageOf(word.id), day = new Date()) {
    const now = state.battle, own = item(word.id), today = dayOf(day);
    own[correct ? "right" : "wrong"][stage - 1]++;
    const log = (state.days[today] ??= { asked: 0, right: 0 });
    log.asked++;
    if (correct) log.right++;
    if (own.moved === now) return {};
    if (own.mastered) {
      own.moved = now;
      if (correct) { own.checkAt = now + between(checkEvery); return {}; }
      Object.assign(own, { mastered: false, box: backTo, due: now + 1 });
      return {};
    }
    if (!correct) { Object.assign(own, { box: Math.max(0, own.box - 1), due: now + 1, moved: now }); return {}; }
    if (own.due > now) return {}; // right, but it was not due yet: too soon to count
    own.moved = now;
    if (own.box < last) { own.box++; own.due = now + gaps[own.box]; return {}; }
    Object.assign(own, { mastered: true, checkAt: now + between(checkEvery) });
    if (!own.badged) { own.badged = true; state.badges++; }
    return { mastered: true };
  }

  /** Badges for a skill point. Gives true when he had enough. */
  function buyPoint() {
    if (state.badges < badgesPerPoint) return false;
    state.badges -= badgesPerPoint;
    state.points++;
    return true;
  }

  /** For Bố: every word with its box and answers, and the days. */
  function report() {
    const list = words.map((w) => {
      const own = state.items[w.id];
      return { word: w, seen: Boolean(own), mastered: Boolean(own?.mastered), stage: stageOf(w.id), box: own?.box ?? 0, right: own?.right ?? [0, 0, 0, 0], wrong: own?.wrong ?? [0, 0, 0, 0] };
    });
    return { battle: state.battle, badges: state.badges, words: list, days: state.days };
  }

  return {
    state, battleWords, oneWord, question, answer, buyPoint, report, stageOf, isMastered,
    mastered: () => words.filter((w) => isMastered(w.id)),
    toSave: () => state,
    load(saved) { if (saved) Object.assign(state, saved); },
  };
}

const dayOf = (day) => `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;

/** A save from before spaced repetition (version 5: { id: { seen, missed } }) as this memory. */
export function fromOldMemory(old = {}) {
  const items = {};
  for (const [id, { seen, missed }] of Object.entries(old)) if (seen) items[id] = { box: missed ? 0 : 1, due: 0, moved: -1, right: [0, 0, 0, 0], wrong: [0, 0, 0, 0] };
  return { battle: 0, badges: 0, points: 0, items, days: {} };
}
