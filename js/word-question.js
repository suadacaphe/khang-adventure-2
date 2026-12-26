// One word asked outside a battle (the forge, a lantern in the fog): the question, four answers, then the word to read.
import { button, element } from "./element.js";
import { strings } from "./strings.js";

const LETTERS = ["A", "B", "X", "Y"];
const wait = (seconds) => new Promise((done) => setTimeout(done, seconds * 1000));

/** allWords = where wrong answers come from. */
export function createWordQuestion({ config, adventure, sound, allWords }) {
  let keys = {}, leave = null;

  window.addEventListener("keydown", (e) => {
    const action = !e.repeat && keys[e.code.replace("Key", "")];
    if (action) { e.preventDefault(); e.stopImmediatePropagation(); action(); }
  });

  /** Waits for `most` seconds; a tap goes on sooner, once `least` seconds have passed. */
  async function reading(root, least, most) {
    let tap;
    await wait(least);
    await Promise.race([wait(most - least), new Promise((done) => { tap = done; root.addEventListener("pointerdown", tap); keys = { A: done }; })]);
    root.removeEventListener("pointerdown", tap);
    keys = {};
  }

  return {
    /** Asks in `body` (inside the box `root`). word = which one (none: the memory chooses). above = the line over the question,
     *  hit / missed = the line after a right / wrong answer. early = it counts even before the word is due.
     *  onAnswer(right) = called at once. Gives true or false, or null when he left. */
    async ask({ root, body, word = adventure.memory.oneWord(), above, hit, missed, early = false, onAnswer }) {
      const { prompt: shown, options, stage } = adventure.memory.question(word, allWords);
      sound.prepareWords([word.id]);
      const prompt = element("div", "prompt"), answers = element("div", "answers");
      prompt.append(element("p", "small", above), element("p", "", strings.callBy[shown]), element("p", "big", word[shown]));
      const picked = await new Promise((done) => {
        leave = () => done(null);
        keys = {};
        answers.append(...options.map((option, i) => {
          const pick = () => done(option.id), node = button("", [element("b", `letter ${LETTERS[i]}`, LETTERS[i]), shown === "en" ? option.vi : option.en], pick);
          node.dataset.value = option.id;
          keys[LETTERS[i]] = pick;
          return node;
        }));
        body.replaceChildren(prompt, answers);
      });
      keys = {}; leave = null;
      if (picked === null) return null;
      const right = picked === word.id;
      const { mastered } = adventure.remember(word, right, stage, early);
      onAnswer?.(right);
      for (const node of answers.children) {
        node.disabled = true;
        node.classList.add(node.dataset.value === word.id ? "right" : node.dataset.value === picked ? "wrong" : "faded");
      }
      prompt.replaceChildren(element("p", "small", right ? hit : missed), element("p", "big", `${word.en} = ${word.vi}`), element("p", "", word.example), ...(mastered ? [element("p", "small", strings.mastered(word.en, word.vi))] : []));
      if (right) sound.speak(word.id); else sound.play("miss");
      await reading(root, config.readSeconds.tapAfter, right ? config.readSeconds.right : config.readSeconds.missed);
      return right;
    },
    /** He leaves while a question waits. */
    stop() { leave?.(); },
  };
}
