// Which words Khang knows: spaced repetition counted in battles, not days. Rules only: no screen, no storage.
// Words are learned packSize at a time (the pack): old and new words mixed. A word learned for good leaves the pack and another takes its place. Only one pack is learned at a time, so its words come back often.
// Each word climbs boxes 0..last. Box -> stage of the question (1 English -> pick Vietnamese, 2 Vietnamese -> pick English,
// 3 English hint -> pick English, 4 like 2 or 3 but with look-alike words) and how many battles until it is due again.
// Right when due: one box up. Wrong: one box down and due next battle. A box moves at most once per battle.
// Right in the last box: learned for good ("mastered"): a word badge, and from then on only a surprise check now and then
// (missed: learned again, beside the pack). Khang is not told about the pack.
// Words Bố marks as known (Bố's notebook) are never asked again and never join the pack; he can take the mark back.
import { shuffle } from "./battle.js";

/** words = [{ id, level, en, vi, hint_en }]; rules = config.words; groups = lists of look-alike word ids (data/words.json);
 *  knownByParent = ids Bố listed as known (data/words.json): each joins the known list once, so his notebook can take it back. */
export function createWordMemory({ words, rules, groups = [], knownByParent = [] }) {
  const { packSize, newPerPack = 0, topicFirst, gaps, stages, perBattle, fewestPerBattle, fewestAtForge, checkEvery, backTo, badgesPerPoint } = rules;
  const last = gaps.length - 1;
  const byId = Object.fromEntries(words.map((w) => [w.id, w]));
  const lookAlike = Object.fromEntries(words.map((w) => [w.id, [...new Set(groups.filter((g) => g.includes(w.id)).flat())].filter((id) => id !== w.id && byId[id])]));
  // points = skill points bought with badges; pack = ids of the words learned now, packNumber = how many words joined it so far
  const state = { battle: 0, badges: 0, points: 0, items: {}, days: {}, pack: [], packNumber: 0, known: [], listed: [], forgeTurns: 0 }; // listed = ids of knownByParent already added; forgeTurns = words the forge asked so far
  const isKnown = (id) => state.known.includes(id);
  const asked = () => words.filter((w) => !isKnown(w.id)); // the words a battle may ask
  const easyFirst = () => asked().sort((a, b) => (b.topic === topicFirst) - (a.topic === topicFirst) || a.level - b.level); // new words in this order
  const item = (id) => (state.items[id] ??= { box: 0, due: 0, moved: -1, right: [0, 0, 0, 0], wrong: [0, 0, 0, 0] });
  const isSeen = (id) => Boolean(state.items[id]);
  const isMastered = (id) => Boolean(state.items[id]?.mastered);
  const isLearning = (id) => isSeen(id) && !isMastered(id) && !isKnown(id);
  const inPack = (id) => state.pack.includes(id);
  /** Asked in battles now: the pack, and learned words he missed at a surprise check. Other seen words wait for their pack. */
  const isActive = (id) => isLearning(id) && (inPack(id) || state.items[id].badged);
  const stageOf = (id) => (isMastered(id) ? 4 : stages[Math.min(state.items[id]?.box ?? 0, last)]);
  const between = ([low, high]) => low + Math.floor(Math.random() * (high - low + 1));
  /** Learned words leave the pack; empty places get words met before and not learned yet (furthest along first)
   * or new ones (easiest first): newPerPack of every packSize words that join are new. Short of one kind, the other fills up. */
  function fillPack() {
    state.pack = state.pack.filter((id) => byId[id] && !isMastered(id) && !isKnown(id));
    while (state.pack.length < packSize) {
      const waiting = words.filter((w) => isLearning(w.id) && !inPack(w.id) && !item(w.id).badged).sort((a, b) => item(b.id).box - item(a.id).box || a.level - b.level);
      const fresh = easyFirst().filter((w) => !isSeen(w.id));
      const n = state.packNumber, wantNew = Math.floor(((n + 1) * newPerPack) / packSize) > Math.floor((n * newPerPack) / packSize);
      const next = (wantNew ? fresh[0] ?? waiting[0] : waiting[0] ?? fresh[0]);
      if (!next) return;
      state.pack.push(next.id);
      state.packNumber++;
      item(next.id).due = Math.min(item(next.id).due, state.battle + 1);
    }
  }

  /** A new battle starts: the words to ask, in order (word armor takes the first ones). */
  function battleWords() {
    state.battle++;
    fillPack();
    const now = state.battle, chosen = [];
    const add = (list) => { for (const w of list) if (chosen.length < perBattle && !chosen.includes(w)) chosen.push(w); };
    const active = words.filter((w) => isActive(w.id));
    // Waited longest first, so no word is left out battle after battle; then the one closest to learned.
    add(active.filter((w) => item(w.id).due <= now).sort((a, b) => item(a.id).due - item(b.id).due || item(b.id).box - item(a.id).box));
    add(shuffle(asked().filter((w) => isMastered(w.id) && item(w.id).checkAt <= now)).slice(0, 1));
    add(active.sort((a, b) => item(a.id).due - item(b.id).due));
    const fewest = Math.min(fewestPerBattle, perBattle);
    for (const list of [shuffle(asked().filter((w) => isMastered(w.id))), easyFirst().filter((w) => !isSeen(w.id))]) for (const w of list) if (chosen.length < fewest && !chosen.includes(w)) chosen.push(w);
    return chosen;
  }

  /** One word outside a battle (the forge), to review: one with a badge, the one the forge asked longest ago, so none
   * comes back before all the others had a turn. Fewer than fewestAtForge badges: words he is learning take turns too. */
  function oneWord() {
    const word = quickWords(1)[0];
    if (!word) return shuffle(asked())[0] ?? shuffle(words)[0];
    item(word.id).forgeTurn = ++state.forgeTurns;
    return word;
  }

  /** So many words to review, taking turns the same way (the quick battle at a lantern: reflex-battle.js). */
  function quickWords(count) {
    const pool = asked().filter((w) => state.items[w.id]?.badged || isMastered(w.id));
    if (pool.length < fewestAtForge) pool.push(...asked().filter((w) => isActive(w.id) && !pool.includes(w)));
    if (count > 1 && pool.length < fewestAtForge) pool.push(...easyFirst().filter((w) => !pool.includes(w)).slice(0, fewestAtForge - pool.length));
    const turn = (w) => state.items[w.id]?.forgeTurn ?? 0;
    return shuffle(pool).sort((a, b) => turn(a) - turn(b)).slice(0, count);
  }

  /** An answer against the clock. It moves no word, for a slip is easy: a missed word he has learned is only checked calmly in the next battle. */
  function review(word, correct, stage, day = new Date()) {
    const own = item(word.id), log = (state.days[dayOf(day)] ??= { asked: 0, right: 0 });
    own[correct ? "right" : "wrong"][stage - 1]++;
    own.forgeTurn = ++state.forgeTurns;
    log.asked++;
    if (correct) log.right++;
    else if (own.mastered) own.checkAt = state.battle + 1;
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
      Object.assign(own, { mastered: false, box: Math.min(backTo, last), due: now + 1 });
      return {};
    }
    if (!correct) { Object.assign(own, { box: Math.max(0, own.box - 1), due: now + 1, moved: now }); return {}; }
    if (own.due > now) return {}; // right, but it was not due yet: too soon to count
    own.moved = now;
    if (own.box < last) { own.box++; own.due = now + gaps[own.box]; return {}; }
    Object.assign(own, { mastered: true, checkAt: now + between(checkEvery) });
    if (!own.badged) { own.badged = true; state.badges++; }
    if (inPack(word.id)) fillPack();
    return { mastered: true };
  }

  /** Badges for a skill point. Gives true when he had enough. */
  function buyPoint() {
    if (state.badges < badgesPerPoint) return false;
    state.badges -= badgesPerPoint;
    state.points++;
    return true;
  }

  /** For Bố: every word with its box and answers, the pack, and the days. */
  function report() {
    const list = words.map((w) => {
      const own = state.items[w.id];
      return { word: w, level: w.level, seen: Boolean(own), mastered: Boolean(own?.mastered), known: isKnown(w.id), inPack: inPack(w.id), stage: stageOf(w.id), box: own?.box ?? 0, right: own?.right ?? [0, 0, 0, 0], wrong: own?.wrong ?? [0, 0, 0, 0] };
    });
    const pack = { size: state.pack.length };
    return { battle: state.battle, badges: state.badges, pack, words: list, days: state.days };
  }

  /** Bố's mark: yes = Khang knows this word, never ask it; no = take the mark back. */
  function setKnown(id, yes) {
    state.known = state.known.filter((one) => one !== id);
    if (yes && byId[id]) state.known.push(id);
    fillPack();
  }

  /** Bố's list in data/words.json: ids not added yet become known. */
  function takeList() {
    for (const id of knownByParent) if (byId[id] && !state.listed.includes(id)) {
      state.listed.push(id);
      if (!state.known.includes(id)) state.known.push(id);
    }
  }
  takeList(); // a new game too

  /** A save from before packs (2026-12-19) has no pack and boxes up to 5: boxes past the last one become the last. */
  function load(saved) {
    if (!saved) return;
    Object.assign(state, { pack: [], packNumber: 0, known: [], listed: [], forgeTurns: 0 }, saved);
    delete state.recent;
    for (const own of Object.values(state.items)) {
      own.box = Math.min(own.box, last);
      if (own.moved >= 0) own.due = Math.min(own.due, own.moved + gaps[own.box]); // saved when the waits were longer
    }
    takeList();
    fillPack();
  }

  return {
    state, battleWords, oneWord, quickWords, review, question, answer, buyPoint, report, stageOf, isMastered, setKnown, load,
    mastered: () => words.filter((w) => isMastered(w.id)),
    toSave: () => state,
  };
}

const dayOf = (day) => `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;

/** A save from before spaced repetition (version 5: { id: { seen, missed } }) as this memory. */
export function fromOldMemory(old = {}) {
  const items = {};
  for (const [id, { seen, missed }] of Object.entries(old)) if (seen) items[id] = { box: missed ? 0 : 1, due: 0, moved: -1, right: [0, 0, 0, 0], wrong: [0, 0, 0, 0] };
  return { battle: 0, badges: 0, points: 0, items, days: {}, pack: [], packNumber: 0 };
}
