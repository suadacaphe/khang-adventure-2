// Bảng Nhờ Việc: three small jobs a day, a stamp when all are done, a chest for enough stamps. Rules only: no screen, no storage.
// Jobs and rewards in data/jobs.json.

/** rules = data/jobs.json. */
export function createJobs(rules, random = Math.random) {
  const all = rules.groups.flat(), jobOf = (id) => all.find((job) => job.id === id);
  const state = { day: "", taken: false, list: [], stamps: 0, chests: 0 }; // list = [{ id, count, done }] of today; chests = waiting at the board
  const need = (job) => job.count ?? 1;
  const active = () => (state.taken ? state.list.filter((one) => !one.done) : []);

  function counts(job, { monster, zone, answers, tower, talk }) {
    if (job.answers) return answers ?? 0;
    if (job.tower) return tower ? 1 : 0;
    if (job.carry) return talk && job.carry.to === talk && job.carry.zone === zone ? 1 : 0;
    if (!monster) return 0;
    const { element, monsters, zone: where } = job.beat;
    return (!element || monster.element === element) && (!monsters || monsters.includes(monster.id)) && (!where || where === zone) ? 1 : 0;
  }

  return {
    state,
    /** A new day: three other jobs, waiting on the board. Gives true when it is new. Jobs left from before are forgotten, nothing is lost. */
    newDay(day) {
      if (state.day === day) return false;
      const before = state.list.map((one) => one.id);
      const list = [], asking = new Set();
      for (const group of rules.groups) {
        const fresh = group.filter((job) => !before.includes(job.id)), others = fresh.filter((job) => !asking.has(job.who)), from = others.length ? others : fresh;
        const job = from[Math.floor(random() * from.length)];
        asking.add(job.who);
        list.push({ id: job.id, count: 0, done: false });
      }
      Object.assign(state, { day, taken: false, list });
      return true;
    },
    take() { state.taken = true; },
    /** Today's jobs: [{ job, count, need, done }]. */
    today: () => state.list.map(({ id, count, done }) => ({ job: jobOf(id), count, need: need(jobOf(id)), done })),
    /** How many jobs he took and has not finished. */
    left: () => active().length,
    /** Something to fetch at the board: new jobs, or a chest. */
    waiting: () => state.chests > 0 || (state.list.length > 0 && !state.taken),
    /** The job that wants him to talk to this person here, or null. */
    carryTo: (who, zone) => active().map((one) => jobOf(one.id)).find((job) => counts(job, { talk: who, zone })) ?? null,
    /** Something happened: { monster, zone } = a battle won, { answers } = right answers, { tower } = a floor cleared, { talk, zone } = he spoke to someone.
     *  Gives { done: the jobs finished just now, stamp: all three are done now, chest: and that filled the card }. */
    note(event) {
      const done = [];
      for (const one of active()) {
        const job = jobOf(one.id);
        one.count = Math.min(need(job), one.count + counts(job, event));
        if (one.count >= need(job)) { one.done = true; done.push(job); }
      }
      const stamp = done.length > 0 && state.list.every((one) => one.done);
      let chest = false;
      if (stamp && ++state.stamps >= rules.stampsPerChest) { state.stamps = 0; state.chests++; chest = true; }
      return { done, stamp, chest };
    },
    /** Takes a waiting chest. Gives false when there is none. */
    openChest() { if (!state.chests) return false; state.chests--; return true; },
    toSave: () => ({ ...state, list: state.list.map((one) => ({ ...one })) }),
    load(saved) {
      if (!saved) return;
      const { day, taken, list, stamps, chests } = saved, known = list.every(({ id }) => jobOf(id));
      Object.assign(state, { day: known ? day : "", taken: known && taken, list: known ? list.map((one) => ({ ...one })) : [], stamps, chests });
    },
  };
}
