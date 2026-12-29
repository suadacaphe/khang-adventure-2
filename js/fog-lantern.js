// Đèn Nhớ bị sương phủ: once a day fog covers one memory lantern Khang knows. He flies there and wins a quick battle (reflex-battle.js) to light it again.
// Rules only: no screen, no storage. Numbers in data/config.json, "fogLantern".

/** rules = config.fogLantern. */
export function createFogLantern(rules) {
  const state = { day: "", spot: null, lit: false };
  return {
    /** A new day: fog on another lantern (not the one he is at, not yesterday's). known = lanterns he can fly to. Gives true when it is new. */
    newDay(day, known, here) {
      if (state.day === day || known.length < rules.fewestLanterns) return false;
      const others = known.filter((spot) => spot !== here && spot !== state.spot);
      Object.assign(state, { day, spot: others[Math.floor(Math.random() * others.length)], lit: false });
      return true;
    },
    /** The lantern in the fog now, or null. */
    spot: () => (state.lit ? null : state.spot),
    light() { state.lit = true; },
    toSave: () => ({ ...state }),
    load(saved) { if (saved) Object.assign(state, { day: saved.day, spot: saved.spot, lit: saved.lit }); },
  };
}
