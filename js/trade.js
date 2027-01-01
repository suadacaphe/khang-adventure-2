// Gold, the forge, the shop and potions (data/trade.json). Rules only: no screen, no storage.

export function createTrade({ gold: found, sell, buy, forge, fuse, stock: shop, potions, most, stone }, { slots, sets, grades }, gear, elements, random = Math.random) {
  const state = { gold: 0, potions: Object.fromEntries(Object.keys(potions).map((id) => [id, 0])), stock: [], winsLeft: 0 };
  const any = (list) => list[Math.floor(random() * list.length)];

  function newStock() {
    state.winsLeft = shop.wins;
    state.stock = Object.keys(slots).map((slot) => {
      let left = random();
      return { slot, set: any(Object.keys(sets)), element: any(elements), grade: Math.max(0, shop.grades.findIndex((chance) => (left -= chance) < 0)), sold: false };
    });
  }

  function pay(price) {
    if (price > state.gold) return false;
    state.gold -= price;
    return true;
  }

  /** Things that can be used up to make this one better: never the ones he wears. */
  const partners = (item) => (item.grade < grades.length - 1 ? gear.spare(item.slot).filter((other) => other.id !== item.id && other.grade === item.grade && !other.second) : []);
  const chance = (item, right = false) => Math.min(1, forge.chance[item.grade] + (item.luck ?? 0) + (right ? forge.word : 0));
  /** Things that can give their element to this one: the same grade, another element, and only one element each. */
  const fusePartners = (item) => (item.second ? [] : gear.spare(item.slot).filter((other) => other.id !== item.id && !other.second && other.element !== item.element && other.grade === item.grade));
  const fuseChance = (item, right = false) => Math.min(1, fuse.chance[item.grade] + (item.fuseLuck ?? 0) + (right ? fuse.word : 0));
  const fee = (item) => forge.fee[item.grade];

  newStock();

  return {
    state, partners, chance, fee, fusePartners, fuseChance,
    canForge: (slot) => gear.all(slot).some((item) => partners(item).length),
    canForgeAny: () => Object.keys(slots).some((slot) => gear.all(slot).some((item) => partners(item).length && fee(item) <= state.gold)),
    /** One blow of the hammer. right = he knew the word. Gives true when the first thing is better now, null when it cannot be done. */
    strike(item, other, right) {
      if (!partners(item).includes(other) || !pay(fee(item))) return null;
      const done = random() < chance(item, right);
      gear.remove(other.id);
      if (done) { item.grade++; delete item.luck; } else item.luck = (item.luck ?? 0) + forge.perFailure;
      return done;
    },

    fuseCost: (item) => fuse.badges[item.grade],
    /** Two elements in one thing: the first keeps its shape and grade, the other is used up. right = he knew the word.
     *  Gives true when it worked, null when it cannot be done. The badges are paid in adventure.js. */
    fuse(item, other, right) {
      if (!fusePartners(item).includes(other)) return null;
      const done = random() < fuseChance(item, right);
      gear.remove(other.id);
      if (done) { item.second = other.element; delete item.fuseLuck; } else item.fuseLuck = (item.fuseLuck ?? 0) + fuse.perFailure;
      return done;
    },

    sellPrice: (item) => sell[item.grade],
    buyPrice: (item) => buy[item.grade],
    sell(item) {
      if (!gear.spare(item.slot).includes(item)) return false;
      gear.remove(item.id);
      state.gold += sell[item.grade];
      return true;
    },
    /** offer = one of state.stock. Gives the thing he has now, or null. */
    buy(offer) {
      if (offer.sold || !pay(buy[offer.grade])) return null;
      offer.sold = true;
      return gear.add(offer);
    },
    buyPotion(id) {
      if (state.potions[id] >= most || !pay(potions[id].price)) return false;
      state.potions[id]++;
      return true;
    },
    /** A potion as a gift (never more than he can carry). */
    givePotions(id, count) { state.potions[id] = Math.min(most, state.potions[id] + count); },
    usePotion(id) {
      if (!state.potions[id]) return null;
      state.potions[id]--;
      return potions[id];
    },
    changeElement(item, element) {
      if (gear.has(item, element) || !pay(stone.price)) return false;
      item.element = element;
      return true;
    },

    /** Gold from somewhere else (the tower). */
    earn(amount) { state.gold += amount; },
    /** After a won battle: the gold he found. */
    win(monster) {
      const [least, highest] = found[monster.tier], amount = least + Math.floor(random() * (highest - least + 1));
      state.gold += amount;
      if (--state.winsLeft <= 0) newStock();
      return amount;
    },
    toSave: () => state,
    load(saved) {
      if (!saved) return;
      const { gold, potions: had, stock, winsLeft } = saved;
      Object.assign(state, { gold, stock, winsLeft });
      for (const id in state.potions) state.potions[id] = had[id] ?? 0;
      if (stock.some(({ slot, set, element, grade }) => !slots[slot] || !sets[set] || !elements.includes(element) || !buy[grade])) newStock();
    },
  };
}
