// What is always on the screen on the map: name, level, HP, XP; and short messages.
import { strings } from "./strings.js";

export function createHud({ root, toastBox, heroName, adventure }) {
  root.innerHTML = '<div class="title"></div><div class="bar"><i></i></div><div class="bar xp"><i></i></div>';
  const [title, hpBar, xpBar] = root.children;
  let shown = "", wasTired = false;

  function toast(text) {
    toastBox.hidden = true;
    void toastBox.offsetWidth; // starts the animation again
    toastBox.textContent = text;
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

  return { toast, update, show(on) { root.hidden = !on; if (on) update(); else toastBox.hidden = true; } };
}
