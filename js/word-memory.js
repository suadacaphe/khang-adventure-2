// Which words Khang knows: spaced repetition counted in battles, not days. Rules only: no screen, no storage.
// Words come in packs (10, easy first). Only one pack is learned at a time, so its words come back often.
// Each word climbs boxes 0..last. Box -> stage of the question (1 English -> pick Vietnamese, 2 Vietnamese -> pick English,
// 3 English hint -> pick English, 4 like 2 or 3 but with look-alike words) and how many battles until it is due again.
// Right when due: one box up. Wrong: one box down and due next battle. A box moves at most once per battle.
// Right in the last box: learned for good ("mastered"): a word badge, and from then on only a surprise check now and then
// (missed: learned again, beside the pack). Every word of the pack mastered: the next pack, without a word to Khang.
import { shuffle } from "./battle.js";

/** words = [{ id, level, en, vi, hint_en }]; rules = config.words; groups = lists of look-alike word ids (data/words.json). */
export function createWordMemory({ words, rules, groups = [] }) {
  const { packSize, newPerPack = 0, gaps, stages, perBattle, fewestPerBattle, checkEvery, backTo, badgesPerPoint } = rules;
  const last = gaps.length - 1;
  const byId = Object.fromEntries(words.map((w) => [w.id, w]));
  const lookAlike = Object.fromEntries(words.map((w) => [w.id, [...new Set(groups.filter((g) => g.includes(w.id)).flat())].filter((id) => id !== w.id && byId[id])]));
  // points = skill points bought with badges; pack = ids of the words learned now, packNumber counts from 1
  const state = { battle: 0, badges: 0, points: 0, items: {}, days: {}, pack: [], packNumber: 0 };
  const easyFirst = [...words].sort((a, b) => a.level - b.level);
  const item = (id) => (state.items[id] ??= { box: 0, due: 0, moved: -1, right: [0, 0, 0, 0], wrong: [0, 0, 0, 0] });
  const isSeen = (id) => Boolean(state.items[id]);
  const isMastered = (id) => Boolean(state.items[id]?.mastered);
  const isLearning = (id) => isSeen(id) && !isMastered(id);
  const inPack = (id) => state.pack.includes(id);
  /** Asked in battles now: the pack, and learned words he missed at a surprise check. Other seen words wait for their pack. */
  const isActive = (id) => isLearning(id) && (inPack(id) || state.items[id].badged);
  const stageOf = (id) => (isMastered(id) ? 4 : stages[Math.min(state.items[id]?.box ?? 0, last)]);
  const between = ([low, high]) => low + Math.floor(Math.random() * (high - low + 1));
  const packDone = () => state.pack.every(isMastered);

  /** The next pack: words met before and not learned yet (furthest along first) and at least newPerPack new ones, easiest first. Short of one kind, the other fills up. */
  function nextPack() {
    const waiting = words.filter((w) => isLearning(w.id) && !inPack(w.id)).sort((a, b) => item(b.id).box - item(a.id).box || a.level - b.level);
    const fresh = easyFirst.filter((w) => !isSeen(w.id));
    const old = waiting.slice(0, Math.max(packSize - newPerPack, packSize - fresh.length));
    state.pack = [...old, ...fresh].slice(0, packSize).map((w) => w.id);
    if (!state.pack.length) return;
    state.packNumber++;
    for (const id of state.pack) item(id).due = Math.min(item(id).due, state.battle + 1);
  }

  /** A new battle starts: the words to ask, in order (word armor takes the first ones). */
  function battleWords() {
    state.battle++;
    if (packDone()) nextPack();
    const now = state.battle, chosen = [];
    const add = (list) => { for (const w of list) if (chosen.length < perBattle && !chosen.includes(w)) chosen.push(w); };
    const active = words.filter((w) => isActive(w.id));
    // Waited longest first, so no word is left out battle after battle; then the one closest to learned.
    add(active.filter((w) => item(w.id).due <= now).sort((a, b) => item(a.id).due - item(b.id).due || item(b.id).box - item(a.id).box));
    add(shuffle(words.filter((w) => isMastered(w.id) && item(w.id).checkAt <= now)).slice(0, 1));
    add(active.sort((a, b) => item(a.id).due - item(b.id).due));
    const fewest = Math.min(fewestPerBattle, perBattle);
    for (const list of [shuffle(words.filter((w) => isMastered(w.id))), easyFirst.filter((w) => !isSeen(w.id))]) for (const w of list) if (chosen.length < fewest && !chosen.includes(w)) chosen.push(w);
    return chosen;
  }

  /** One word outside a battle (the forge): the most urgent one, without starting a battle. */
  function oneWord() {
    const active = words.filter((w) => isActive(w.id)).sort((a, b) => item(a.id).due - item(b.id).due);
    return active[0] ?? shuffle(words.filter((w) => isMastered(w.id)))[0] ?? shuffle(words)[0];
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
    if (inPack(word.id) && packDone()) nextPack();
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
      return { word: w, level: w.level, seen: Boolean(own), mastered: Boolean(own?.mastered), inPack: inPack(w.id), stage: stageOf(w.id), box: own?.box ?? 0, right: own?.right ?? [0, 0, 0, 0], wrong: own?.wrong ?? [0, 0, 0, 0] };
    });
    const pack = { number: state.packNumber, size: state.pack.length, done: state.pack.filter(isMastered).length };
    return { battle: state.battle, badges: state.badges, pack, words: list, days: state.days };
  }

  /** A save from before packs (2026-12-19) has no pack and boxes up to 5: boxes past the last one become the last. */
  function load(saved) {
    if (!saved) return;
    Object.assign(state, { pack: [], packNumber: 0 }, saved);
    delete state.recent;
    for (const own of Object.values(state.items)) own.box = Math.min(own.box, last);
    state.pack = state.pack.filter((id) => byId[id]);
    if (packDone()) nextPack();
    else if (state.pack.length < packSize) { // a pack from a save with a smaller packSize: new words join it now
      for (const w of easyFirst) if (state.pack.length < packSize && !isSeen(w.id)) { state.pack.push(w.id); item(w.id).due = state.battle + 1; }
    }
  }

  return {
    state, battleWords, oneWord, question, answer, buyPoint, report, stageOf, isMastered, load,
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
