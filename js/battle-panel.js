// The words and buttons of a battle (HTML over the canvas, so text stays sharp and easy to tap).
import { strings } from "./strings.js";

const LETTERS = ["A", "B", "X", "Y"];

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function createBattlePanel({ root, elements, sound }) {
  const heroCard = createCard("hero-card"), monsterCard = createCard("monster-card");
  const message = element("div", "panel message");
  const choices = element("div", "choices");
  const result = element("div", "panel result");
  root.replaceChildren(heroCard.node, monsterCard.node, message, choices, result);
  let keys = {}; // letter -> what it does now

  window.addEventListener("keydown", (e) => {
    if (root.hidden || e.repeat) return;
    const action = keys[e.code.replace("Key", "")] ?? (["Enter", "Space"].includes(e.code) ? keys.any : null);
    if (action) { e.preventDefault(); action(); }
  });

  function createCard(className) {
    const node = element("div", `panel card ${className}`);
    const title = element("div", "title"), bar = element("div", "bar"), fill = element("i"), small = element("div", "small");
    bar.append(fill); node.append(title, bar, small);
    return { node, title, fill, small };
  }

  function setBar(card, hp, full) {
    card.fill.style.width = `${(100 * hp) / full}%`;
    card.fill.className = hp / full < 0.3 ? "low" : "";
  }

  function say(...lines) {
    message.replaceChildren(...lines.filter(Boolean).map((line) => (typeof line === "string" ? element("p", "", line) : line)));
  }

  /** Shows buttons and waits for one of them. items = [{ letter, value, content }] */
  function pick(items, className) {
    return new Promise((done) => {
      const choose = (value) => { sound.play("tap"); keys = {}; for (const b of choices.children) b.disabled = true; done(value); };
      choices.className = `choices ${className}`;
      keys = {};
      choices.replaceChildren(...items.map(({ letter, value, content }) => {
        const button = element("button", "panel wood");
        button.dataset.value = value;
        button.append(element("b", `letter ${letter}`, letter), ...content);
        button.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!button.disabled) choose(value); });
        keys[letter] = () => choose(value);
        return button;
      }));
    });
  }

  const icon = (name) => { const img = element("img"); img.src = `assets/icons/skills/${name}.png`; img.alt = ""; return img; };

  return {
    open({ heroName, monster }) {
      heroCard.title.textContent = heroName;
      monsterCard.title.replaceChildren(icon(monster.element), element("span", "", monster.name));
      choices.replaceChildren(); say(""); result.hidden = true; root.hidden = false;
    },
    close() { root.hidden = true; keys = {}; },
    say,
    setHero(hp, full, level) { setBar(heroCard, hp, full); heroCard.small.textContent = strings.level(level); },
    setMonster(hp, full, armorLayers) {
      setBar(monsterCard, hp, full);
      monsterCard.small.textContent = armorLayers ? `${strings.wordArmor} ${"◆".repeat(armorLayers)}` : "";
    },
    clearChoices: () => choices.replaceChildren(),

    chooseSpell(spells) {
      say(strings.chooseSpell);
      return pick(spells.map((name, i) => ({ letter: LETTERS[i], value: name, content: [icon(name), element("span", "", elements[name].name)] })), "spells");
    },

    ask({ word, promptType, options }) {
      const byMeaning = promptType === "vi";
      say(element("p", "small", byMeaning ? strings.callByMeaning : strings.callByHint), element("p", byMeaning ? "big" : "hint", byMeaning ? word.vi : word.hint_en));
      return pick(options.map((option, i) => ({ letter: LETTERS[i], value: option.id, content: [element("span", "", option.en)] })), "words");
    },

    /** Marks the right word (and his, if it was another one) and shows how it is used. */
    reveal(word, chosenId) {
      for (const button of choices.children) {
        if (button.dataset.value === word.id) button.classList.add("right");
        else button.classList.add(button.dataset.value === chosenId ? "wrong" : "faded");
      }
      say(element("p", "pair", `${word.en} = ${word.vi}`), element("p", "example", word.example));
    },

    /** Waits for `most` seconds; a tap goes on sooner, once `least` seconds have passed. */
    pause(least, most) {
      return new Promise((done) => {
        const finish = () => { clearTimeout(end); root.removeEventListener("pointerdown", tap); keys = {}; done(); };
        const start = performance.now();
        const tap = () => { if (performance.now() - start >= least * 1000) finish(); };
        const end = setTimeout(finish, most * 1000);
        root.addEventListener("pointerdown", tap);
        keys = { any: tap, A: tap };
      });
    },

    finish({ title, lines, button }) {
      return new Promise((done) => {
        choices.replaceChildren(); say("");
        const go = element("button", "panel wood", button);
        const end = () => { sound.play("tap"); keys = {}; done(); };
        go.addEventListener("pointerdown", (e) => { e.preventDefault(); end(); });
        result.replaceChildren(element("div", "result-title", title), ...lines.map(({ text, className }) => element("p", className, text)), go);
        result.hidden = false;
        keys = { any: end, A: end };
      });
    },
  };
}
