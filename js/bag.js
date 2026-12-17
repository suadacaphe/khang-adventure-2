// Khang's bag: his staffs, and the moves he learns with his points. Opened from the map.
import { button, element, iconOf } from "./element.js";
import { strings } from "./strings.js";

/** storyItems = () => [{ id, name }]. */
export function createBag({ root, config, adventure, sound, heroName, storyItems }) {
  const { gear } = adventure, { elements, moves, matchups, learning } = config, { most } = config.mana;
  let tab = "gear", staff = null, move = null, news = "", close = null; // staff = element looked at, move = move looked at

  window.addEventListener("keydown", (e) => {
    if (close && !e.repeat && ["Escape", "KeyI"].includes(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); close(); }
  });

  const act = (change) => () => { sound.play("tap"); news = ""; change(); draw(); };
  const inHand = () => gear.wearing("staff").element;

  function draw() {
    const tabs = element("div", "tabs");
    for (const id of ["gear", "spells"]) {
      const choice = button(id === tab ? "chosen" : "", [strings.bagTabs[id]], act(() => { tab = id; }));
      if (id === "spells" && adventure.canImproveAny()) choice.append(element("b", "badge", adventure.points()));
      tabs.append(choice);
    }
    tabs.append(button("close", [strings.close], () => { sound.play("tap"); close(); }));
    const page = element("div", `panel page ${tab}`);
    page.append(...(tab === "gear" ? [drawHero(), drawStaffs()] : drawMoves()));
    root.replaceChildren(tabs, page);
  }

  function drawHero() {
    const side = element("div", "side"), face = element("img", "face"), hand = element("div", "slot"), text = element("div");
    face.src = "assets/portraits/hero-happy.png";
    text.append(element("div", "small", strings.wearing), element("div", "", gear.name(gear.wearing("staff"), elements[inHand()].name)));
    hand.append(iconOf(gear.icon(gear.wearing("staff"))), text);
    side.append(face, element("div", "name", `${heroName} · ${strings.level(adventure.hero.level)}`),
      element("p", "stats", strings.heroStats(adventure.fullHp(), adventure.damage(), most)), hand);
    const kept = storyItems();
    if (kept.length) {
      const row = element("div", "kept");
      row.append(...kept.map(({ id }) => iconOf(`items/${id}`)));
      side.append(row);
    }
    return side;
  }

  function drawStaffs() {
    const main = element("div", "main"), grid = element("div", "staffs"), four = element("div", "four"), mine = gear.elementsOf("staff");
    staff ??= inHand();
    for (const [id, { color }] of Object.entries(elements)) {
      const has = mine.includes(id), count = gear.count("staff", id);
      const tile = button(`tile ${id === staff ? "chosen" : ""} ${has ? "" : "unknown"}`, [iconOf(`items/staff-fox-${id}`)], act(() => { staff = id; }));
      tile.style.setProperty("--color", color);
      tile.dataset.value = id;
      if (count > 1) tile.append(element("b", "plus", `×${count}`));
      if (id === inHand()) tile.append(element("b", "worn", "✓"));
      grid.append(tile);
    }
    for (const id of adventure.movesOf(staff)) {
      const one = element("div", adventure.isLearned(id) ? "" : "unknown");
      one.append(iconOf(`moves/${id}`), moves[id].name);
      four.append(one);
    }
    const row = Object.entries(matchups[staff]), names = (test) => row.filter(([, times]) => test(times)).map(([id]) => elements[id].name).join(", ");
    const detail = element("div", "detail"), text = element("div");
    text.append(element("div", "name", mine.includes(staff) ? elements[staff].name : `${elements[staff].name} · ${strings.none}`),
      element("p", "", strings.strongAgainst(names((times) => times > 1))), element("p", "", strings.weakAgainst(names((times) => times < 1))));
    detail.append(text);
    if (mine.includes(staff) && staff !== inHand()) detail.append(button("wear", [strings.wear], act(() => gear.change("staff", staff))));
    main.append(element("div", "name", strings.staffs), element("p", "small", strings.staffHint), grid, four, detail);
    return main;
  }

  function drawMoves() {
    move ??= Object.keys(moves).find((id) => moves[id].element === inHand());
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
      element("p", "small", strings.moveNumbers(Math.round(adventure.damage() * power * (learned ? adventure.power(move) : 1)), mana)));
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
    /** Resolves when Khang closes the bag. */
    open() {
      return new Promise((done) => {
        close = () => { close = null; root.hidden = true; done(); };
        tab = adventure.canImproveAny() ? "spells" : "gear";
        staff = move = null; news = "";
        draw();
        root.hidden = false;
      });
    },
  };
}
