// What Khang owns and wears, and what monsters drop (data/gear.json). Rules only: no screen, no storage.

/** elements = the ids of all elements. */
export function createGear({ sets, start, drops }, elements, random = Math.random) {
  let owned = []; // every thing he has: { id, slot, set, element }
  const worn = {}; // slot -> id
  let misses = 0; // wins since the last find
  let older = null; // things from an older kind of gear, kept for later

  const find = (id) => owned.find((item) => item.id === id);
  const wearing = (slot) => find(worn[slot]);
  const elementsOf = (slot) => elements.filter((element) => owned.some((item) => item.slot === slot && item.element === element));
  const any = (list) => list[Math.floor(random() * list.length)];

  function wear(id) { worn[find(id).slot] = id; }

  function add({ slot, set, element }) {
    const item = { id: Math.max(0, ...owned.map((other) => other.id)) + 1, slot, set, element };
    owned.push(item);
    if (!worn[slot]) wear(item.id);
    return item;
  }

  /** After a win: what the monster dropped, or null. */
  function drop(monster) {
    const mine = elementsOf("staff"), others = elements.filter((element) => element !== monster.element);
    const staff = (element) => { misses = 0; return add({ slot: "staff", set: any(Object.keys(sets)), element }); };
    if (mine.length < 2) return staff(any(elements.filter((element) => !mine.includes(element))));
    if (random() >= drops.chance + drops.extraPerMiss * misses) { misses++; return null; }
    return staff(random() < drops.ownElement ? monster.element : any(others));
  }

  start.forEach(add);

  return {
    wearing, elementsOf, wear, add, drop,
    all: () => [...owned],
    icon: ({ slot, set, element }) => `items/${slot}-${set}-${element}`, // picture in assets/icons/
    name: ({ slot, set }, elementName) => `${sets[set][slot]} hệ ${elementName}`,
    count: (slot, element) => owned.filter((item) => item.slot === slot && item.element === element).length,
    /** Puts on something of that slot and element. */
    change(slot, element) { wear(owned.find((item) => item.slot === slot && item.element === element).id); },
    toSave: () => ({ owned, worn, misses, older }),
    load(saved) {
      owned = saved.owned.filter((item) => elements.includes(item.element));
      for (const slot in worn) delete worn[slot];
      for (const id of Object.values(saved.worn)) if (find(id)) wear(id);
      ({ misses, older } = saved);
      for (const item of start) if (!wearing(item.slot)) add(item); // never without a weapon
    },
  };
}
