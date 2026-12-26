// Flying between memory lanterns: the box that asks where to. director.js decides who may fly and does the flying.
import { strings } from "./strings.js";

const element = (tag, className, text) => Object.assign(document.createElement(tag), { className, textContent: text ?? "" });

/** root = the box. choose(places, here) gives the lantern spot chosen, or null to stay.
 *  places = [{ act, name, lanterns: [{ spot, name }] }], a zone each; here = the lantern he stands by; foggy = the one in the fog today.
 *  One act at a time, chosen with the buttons on top, so everything fits without scrolling (touch cannot scroll in this game). */
export function createTravel({ root, sound }) {
  return {
    choose(places, here, foggy = null) {
      return new Promise((done) => {
        const end = (spot) => (e) => { e.preventDefault(); e.stopPropagation(); root.hidden = true; if (spot) sound.play("tap"); done(spot); };
        const acts = [...new Set(places.map((place) => place.act))], list = element("div", "list"), tabs = element("div", "acts");
        const lanternButton = (lantern) => {
          const button = element("button", "panel wood", lantern.spot === here ? strings.flyHere(lantern.name) : lantern.spot === foggy ? strings.flyFoggy(lantern.name) : lantern.name);
          if (lantern.spot === here) button.disabled = true;
          else button.addEventListener("pointerdown", end(lantern.spot));
          return button;
        };
        const show = (act) => {
          for (const tab of tabs.children) tab.classList.toggle("chosen", tab.dataset.act === act);
          list.replaceChildren(...places.filter((place) => place.act === act).flatMap(({ name, lanterns }) => [element("p", "zone", name), ...lanterns.map(lanternButton)]));
        };
        if (acts.length > 1) tabs.append(...acts.map((act) => {
          const tab = element("button", "panel wood", act);
          if (places.some((place) => place.act === act && place.lanterns.some((lantern) => lantern.spot === foggy))) tab.append(element("b", "cloud", "☁"));
          tab.dataset.act = act;
          tab.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); sound.play("tap"); show(act); });
          return tab;
        }));
        const stay = element("button", "panel wood stay", strings.flyStay);
        stay.addEventListener("pointerdown", end(null));
        root.replaceChildren(element("div", "title", strings.flyTitle), tabs, list, element("p", "hint", strings.flyHint), stay);
        show((places.find((place) => place.lanterns.some((lantern) => lantern.spot === here)) ?? places.at(-1)).act);
        root.hidden = false;
      });
    },
  };
}
