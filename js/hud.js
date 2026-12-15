// What is always on the screen on the map: name, level, HP, XP, the goal, the talk button; and short messages.
import { strings } from "./strings.js";

export function createHud({ root, goalBox, talkButton, toastBox, heroName, adventure }) {
  root.innerHTML = '<div class="title"></div><div class="bar"><i></i></div><div class="bar xp"><i></i></div>';
  const [title, hpBar, xpBar] = root.children;
  let shown = "", wasTired = false, talk = null;

  talkButton.addEventListener("pointerdown", (e) => { e.preventDefault(); talk?.go(); });
  window.addEventListener("keydown", (e) => {
    if (talk && !e.repeat && ["Space", "Enter", "KeyE"].includes(e.code)) { e.preventDefault(); talk.go(); }
  });

  function toast(text, icon) {
    toastBox.hidden = true;
    void toastBox.offsetWidth; // starts the animation again
    toastBox.textContent = text;
    if (icon) { const picture = new Image(); picture.src = icon; toastBox.prepend(picture); }
    toastBox.hidden = false;
  }

  /** Cheap to call every frame: only draws when something changed. */
  function update() {
    const { level, hp, xp } = adventure.hero;
    const state = `${level} ${hp} ${xp}`;
    if (state === shown) return;
    shown = state;
    title.textContent = `${heroName} · ${strings.level(level)}`;
    hpBar.firstChild.style.width = `${(100 * hp) / adventure.fullHp()}%`;
    hpBar.firstChild.className = adventure.isTired() ? "low" : "";
    xpBar.firstChild.style.width = `${(100 * xp) / adventure.xpNeeded()}%`;
    if (adventure.isTired() && !wasTired) toast(strings.tired);
    wasTired = adventure.isTired();
  }

  return {
    toast, update,
    setGoal(text) { goalBox.textContent = text; },
    /** someone = { name, go } close enough to talk to, or null. */
    setTalk(someone) {
      if (someone?.name !== talk?.name) talkButton.textContent = someone ? strings.talkTo(someone.name) : "";
      talk = someone;
      talkButton.hidden = !someone;
    },
    show(on) { root.hidden = goalBox.hidden = !on; if (on) update(); else toastBox.hidden = true; },
  };
}
