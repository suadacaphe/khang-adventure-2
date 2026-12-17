// Khang's bag: what he wears, what he found, and the moves he learns with his points. Opened from the map, or in battle to change gear.
import { button, element, iconOf } from "./element.js";
import { strings } from "./strings.js";

const PER_PAGE = 12; // things on one page

/** storyItems = () => [{ id, name }]. */
export function createBag({ root, config, gearData, adventure, sound, heroName, storyItems }) {
  const { gear } = adventure, { elements, moves, matchups, learning } = config, { slots, grades, sameElement } = gearData;
  let tab = "gear", slot = "staff", chosen = null, sheet = 0; // what he looks at: slot, thing, page
  let move = null, news = "", close = null, inBattle = false;

  window.addEventListener("keydown", (e) => {
    if (close && !e.repeat && ["Escape", "KeyI"].includes(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); close(); }
  });

  const act = (change) => () => { sound.play("tap"); news = ""; change(); draw(); };
  const elementName = (id) => elements[id].name;
  const nameOf = (item) => gear.name(item, elementName(item.element));
  const look = (next) => { slot = next; chosen = gear.wearing(slot) ?? null; sheet = Math.max(0, Math.floor(gear.stacks(slot).findIndex(({ item }) => gear.isWorn(item)) / PER_PAGE)); };

  function draw() {
    const tabs = element("div", "tabs");
    if (inBattle) tabs.append(element("div", "panel note", strings.battleBag));
    else for (const id of ["gear", "spells"]) {
      const choice = button(id === tab ? "chosen" : "", [strings.bagTabs[id]], act(() => { tab = id; }));
      if (id === "spells" && adventure.canImproveAny()) choice.append(element("b", "badge", adventure.points()));
      tabs.append(choice);
    }
    tabs.append(button("close", [inBattle ? strings.done : strings.close], () => { sound.play("tap"); close(); }));
    const page = element("div", `panel page ${tab}`);
    page.append(...(tab === "gear" ? [drawHero(), drawThings()] : drawMoves()));
    root.replaceChildren(tabs, page);
  }

  /** A picture in a frame with the colour of its grade. */
  function framed(item) {
    const picture = element("span", `item grade-${item.grade}`);
    picture.style.setProperty("--color", grades[item.grade].color);
    picture.append(iconOf(gear.icon(item)));
    return picture;
  }

  function drawHero() {
    const side = element("div", "side"), face = element("img", "face");
    face.src = "assets/portraits/hero-happy.png";
    side.append(face, element("div", "name", `${heroName} · ${strings.level(adventure.hero.level)}`), element("p", "stats", strings.heroStats(adventure.fullHp(), adventure.mostMana())));
    for (const [id, { name }] of Object.entries(slots)) {
      const item = gear.wearing(id), text = element("span");
      text.append(element("small", "", name), item ? `${gearData.sets[item.set].name} · ${elementName(item.element)}` : strings.emptySlot);
      const row = button(`slot ${id === slot ? "chosen" : ""}`, [item ? framed(item) : element("span", "item"), text], act(() => look(id)));
      row.dataset.value = id;
      side.append(row);
    }
    for (const id of Object.keys(elements)) {
      const share = sameElement[gear.allWorn().filter((item) => item.element === id).length];
      if (share) side.append(element("p", "small", strings.sameElement(elementName(id), share)));
    }
    return side;
  }

  function drawThings() {
    const main = element("div", "main"), grid = element("div", "things"), stacks = gear.stacks(slot), pages = Math.max(1, Math.ceil(stacks.length / PER_PAGE));
    sheet = Math.min(sheet, pages - 1);
    const top = element("div", "top");
    top.append(element("div", "name", slots[slot].name));
    if (pages > 1) {
      top.append(button("turn", [strings.previous], act(() => { sheet = (sheet + pages - 1) % pages; })), element("b", "", `${sheet + 1}/${pages}`), button("turn", [strings.next], act(() => { sheet = (sheet + 1) % pages; })));
    }
    for (const { item, count } of stacks.slice(sheet * PER_PAGE, (sheet + 1) * PER_PAGE)) {
      const tile = button(`tile ${item.id === chosen?.id ? "chosen" : ""}`, [framed(item)], act(() => { chosen = item; }));
      tile.dataset.value = item.id;
      tile.ariaLabel = nameOf(item);
      if (count > 1) tile.append(element("b", "plus", `×${count}`));
      if (gear.isWorn(item)) tile.append(element("b", "worn", "✓"));
      grid.append(tile);
    }
    if (!stacks.length) grid.append(element("p", "empty", strings.nothingHere));
    main.append(top, grid);
    if (chosen) main.append(drawThing(chosen));
    const kept = inBattle ? [] : storyItems();
    if (kept.length) {
      const row = element("div", "kept");
      row.append(...kept.map(({ id }) => iconOf(`items/${id}`)));
      main.append(row);
    }
    return main;
  }

  function drawThing(item) {
    const detail = element("div", "detail"), text = element("div"), grade = grades[item.grade], own = item.element, isStaff = item.slot === "staff";
    const names = (test) => Object.keys(elements).filter(test).map(elementName).join(", ");
    const strong = names((id) => matchups[own][id] > 1), weak = names((id) => matchups[id][own] > 1), title = element("div", "name", nameOf(item));
    title.style.color = grade.color;
    text.append(title, element("p", "", `${grade.name} · ${strings.effect[item.slot](gear.effect(item))}`), element("p", "small", (isStaff ? strings.attackNote : strings.armorNote)(strong, weak)));
    detail.append(text);
    const on = gear.isWorn(item);
    if (!on) detail.append(button("wear", [isStaff ? strings.hold : strings.wear], act(() => adventure.changeGear(() => gear.wear(item.id)))));
    else if (!isStaff) detail.append(button("wear", [strings.takeOff], act(() => adventure.changeGear(() => gear.takeOff(item.slot)))));
    return detail;
  }

  function drawMoves() {
    move ??= Object.keys(moves).find((id) => moves[id].element === gear.wearing("staff").element);
    const rows = Object.entries(elements).map(([id, { name }]) => {
      const row = element("div", "row"), label = element("div", "element");
      label.append(iconOf(`skills/${id}`), name);
      row.append(label, ...adventure.movesOf(id).map(drawMove));
      return row;
    });
    return [element("div", "name", strings.points(adventure.points())), element("p", "small", strings.pointsHint(learning.pointsPerLevel)), ...rows, drawMoveDetail()];
  }

  function drawMove(id) {
    const raised = adventure.ranks[id] - 1, learned = adventure.isLearned(id), text = element("span", "", moves[id].name);
    if (learned) text.append(element("b", "pips", "◆".repeat(raised) + "◇".repeat(learning.mostRaises - raised)));
    const tile = button(`tile ${id === move ? "chosen" : ""} ${learned ? "" : "unknown"} ${adventure.canImprove(id) ? "can" : ""}`, [iconOf(`moves/${id}`), text], act(() => { move = id; }));
    tile.dataset.value = id;
    return tile;
  }

  function drawMoveDetail() {
    const { name, text: about, mana, power, element: own } = moves[move], box = element("div", "detail"), text = element("div");
    const learned = adventure.isLearned(move), cost = adventure.costOf(move), line = adventure.movesOf(own);
    text.append(element("div", "name", news || name), element("p", "", about),
      element("p", "small", strings.moveNumbers(Math.round(adventure.damage() * power * adventure.power(move)), mana)));
    box.append(iconOf(`moves/${move}`), text);
    if (adventure.canImprove(move)) {
      box.append(button("wear improve", [(learned ? strings.raise : strings.learn)(cost)], () => {
        adventure.improve(move);
        sound.play("level-up");
        news = learned ? "" : strings.learned(name);
        draw();
      }));
    } else {
      box.append(element("b", "small", cost !== null ? strings.needPoints(cost) : learned ? strings.strongest : strings.learnFirst(moves[line.find((id) => !adventure.isLearned(id))].name)));
    }
    return box;
  }

  return {
    /** Resolves when Khang closes the bag: true if he wears other things now. inBattle = only the gear. */
    open({ inBattle: fighting = false } = {}) {
      return new Promise((done) => {
        const worn = () => gear.allWorn().map((item) => item.id).join(), before = worn();
        close = () => { close = null; root.hidden = true; done(worn() !== before); };
        inBattle = fighting;
        tab = !inBattle && adventure.canImproveAny() ? "spells" : "gear";
        look("staff"); move = null; news = "";
        draw();
        root.hidden = false;
      });
    },
  };
}
