// Đèn Nhớ bị sương phủ: once a day fog covers one memory lantern Khang knows. He flies there and calls some words to light it again.
// First the rules (no screen, no storage), then the screen. Numbers in data/config.json, "fogLantern".
import { button, element } from "./element.js";
import { strings } from "./strings.js";

/** rules = config.fogLantern. */
export function createFogLantern(rules) {
  const state = { day: "", spot: null, called: [], lit: false }; // called = ids of the words he called right today
  return {
    /** A new day: fog on another lantern (not the one he is at, not yesterday's). known = lanterns he can fly to. Gives true when it is new. */
    newDay(day, known, here) {
      if (state.day === day || known.length < rules.fewestLanterns) return false;
      const others = known.filter((spot) => spot !== here && spot !== state.spot);
      Object.assign(state, { day, spot: others[Math.floor(Math.random() * others.length)], called: [], lit: false });
      return true;
    },
    /** The lantern in the fog now, or null. */
    spot: () => (state.lit ? null : state.spot),
    called: () => state.called,
    left: () => rules.words - state.called.length,
    /** A word called right. Gives true when that was the last one: the lantern is lit. */
    call(id) {
      if (state.lit) return false;
      state.called.push(id);
      state.lit = state.called.length >= rules.words;
      return state.lit;
    },
    toSave: () => ({ ...state }),
    load(saved) { if (saved) Object.assign(state, saved); },
  };
}

/** The screen: the lantern in its fog, and the words. fog = the rules above; asking = word-question.js. */
export function createFogScreen({ root, fog, rules, adventure, asking, sound }) {
  return {
    /** Resolves true when the lantern is lit, false when he leaves it for later. onCalled = after every answer (to save). */
    open(onCalled) {
      return new Promise((done) => {
        const lamp = element("div", "lamp"), clouds = Array.from({ length: 3 }, () => element("i", "cloud")), flames = element("div", "flames");
        const side = element("div", "side"), body = element("div", "main"), page = element("div", "panel page"), tabs = element("div", "tabs");
        let away = false;
        const end = (lit) => { away = true; root.hidden = true; done(lit); };
        const draw = () => {
          const lit = rules.words - fog.left();
          for (const cloud of clouds) cloud.style.opacity = fog.left() / rules.words;
          lamp.classList.toggle("lit", !fog.left());
          flames.replaceChildren(...Array.from({ length: rules.words }, (_, i) => element("i", i < lit ? "on" : "")));
        };
        lamp.append(...clouds);
        side.append(lamp, flames, element("p", "says", strings.fogHelp));
        page.append(side, body);
        tabs.append(element("div", "panel name", strings.fogTitle), button("close", [strings.fogLater], () => { sound.play("tap"); asking.stop(); end(!fog.left()); }));
        root.replaceChildren(tabs, page);
        draw();
        root.hidden = false;

        (async () => {
          const words = adventure.memory.reviewWords(fog.left(), fog.called());
          while (words.length && !away) {
            const word = words.shift();
            const right = await asking.ask({ root, body, word, above: strings.fogCall, hit: strings.fogThinner, missed: strings.fogStays, early: true, onAnswer(correct) {
              if (correct) { if (fog.call(word.id)) adventure.memory.state.badges += rules.badges; draw(); }
              onCalled();
            } });
            if (right === false) words.push(word); // comes back at the end
          }
          if (!away) end(true);
        })();
      });
    },
  };
}
