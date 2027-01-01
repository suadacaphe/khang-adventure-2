// Leads the game: map -> talking -> battle -> map, and saves along the way.
import { saveGame } from "./save.js";
import { strings } from "./strings.js";

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

export function createDirector({ game, config, gearData, tradeData, data, words, bag, workshop, travel, story, adventure, tower, readJson, controls, hud, panel, spellCanvas, dialogue, sound, openZone, flashBox, zoneName, lanterns, fog, view, jobs, jobRules, jobBoard, onProblem }) {
  let map = null; // the MapScene, once it is ready
  let zone = null, look = null; // where he is, and how it looks and sounds there ("look" in data/maps/)
  let busy = true;
  const known = new Set(lanterns); // the memory lanterns he has stood by: he can fly to them
  const zoneOf = (spot) => data.zones.find((z) => z.restSpots.includes(spot));
  let floor = null; // in the tower: { info (tower.js floor), done, chestOpen, outside (the town place he left, for saving) }
  let later = null; // the lantern in the fog where he just lost: he can fly from it until he walks away
  const today = () => new Date().toLocaleDateString("sv"); // 2026-12-19, his own day

  function setBusy(on) {
    busy = on;
    map.still = on;
    controls.pause(on);
    hud.setTalk(null);
  }

  /** Runs one thing at a time, with Khang standing still. */
  async function lead(action) {
    if (busy) return;
    setBusy(true);
    try { await action(); await map.dressHero(); } catch (problem) { onProblem(problem); return; }
    await wait(250); // so the tap that closed a box does not also start the next one
    map.roamers.calm();
    setBusy(false);
  }

  const lanternName = (spot) => data.lanterns[spot] ?? spot;
  const jobsOpen = () => story.has(jobRules.opensAfter);
  const jobLines = () => (!jobsOpen() ? [] : jobs.waiting() ? [strings.jobsGoal] : jobs.today().filter((one) => !one.done).map(({ job, count, need }) => strings.jobLine(job.short, count, need)));
  const showGoal = () => hud.setGoal(jobsOpen() && jobs.left() ? strings.jobsToday : story.goal(), [...(fog.spot() ? [strings.fogGoal(lanternName(fog.spot()))] : []), ...jobLines()]);

  /** A new day: new notes on the board (from the end of the story on). */
  function newJobs() {
    if (jobsOpen() && jobs.newDay(today())) setTimeout(() => { if (jobs.waiting()) hud.toast(strings.jobsNews); }, 3600); // between the zone's name and the fog
  }

  /** At the board: a chest when one waits, then today's notes. */
  async function readJobs() {
    if (!jobsOpen()) return dialogue.play([{ text: strings.jobsEmpty }]);
    newJobs();
    while (jobs.openChest()) {
      const { grade, gold, badges } = jobRules.chest, item = adventure.gear.gift(grade);
      adventure.trade.earn(gold);
      adventure.memory.state.badges += badges;
      save();
      sound.play("level-up");
      hud.toast(view.nameOf(item), `assets/icons/${adventure.gear.icon(item)}.png`);
      await dialogue.play([{ text: strings.jobChestOpen(view.nameOf(item), gearData.grades[grade].name, gold, badges) }]);
    }
    await jobBoard.open();
    jobs.take();
    map.followStory();
    showGoal();
    save();
  }

  /** Something that may count for today's jobs (jobs.note): thanks, gold, and the stamp when all are done. */
  async function countJobs(event) {
    const { done, stamp, chest } = jobs.note(event), { gold, badges } = jobRules.reward;
    showGoal();
    if (!done.length) return;
    adventure.trade.earn(gold * done.length);
    if (stamp) adventure.memory.state.badges += badges;
    map.followStory();
    save();
    sound.play("item");
    const mood = (who) => (data.characters[who].portraits.includes("happy") ? "happy" : "neutral");
    const stamps = chest ? jobRules.stampsPerChest : jobs.state.stamps;
    await dialogue.play([
      ...done.flatMap((job) => [{ speaker: job.who, portraitMood: mood(job.who), text: job.thanks }, { text: strings.jobDone(story.nameOf(job.who), gold) }]),
      ...(stamp ? [{ text: strings.jobStamp(stamps, jobRules.stampsPerChest, badges) }] : []),
      ...(chest ? [{ text: strings.jobChest }] : []),
    ]);
  }

  /** Talking to someone: what today's job brings them, or what the story says. */
  async function talkTo(who) {
    const job = jobs.carryTo(who, zone.id);
    if (!job) return playScene({ type: "talk", who, zone: zone.id });
    await dialogue.play(job.lines);
    await countJobs({ talk: who, zone: zone.id });
  }

  const rightAnswers = () => Object.values(adventure.memory.state.days).reduce((sum, { right }) => sum + right, 0);

  /** A new day (he may play past midnight): fog on another lantern. */
  function comeFog() {
    if (!fog.newDay(today(), [...known].filter(zoneOf), map.lastRest?.spot)) return;
    setTimeout(() => { if (fog.spot()) hud.toast(strings.fogNews(lanternName(fog.spot()))); }, 7500); // after the greeting
  }

  /** At the lantern in the fog: a quick battle against one of the zone's monsters to light it again. */
  async function lightLantern(spot) {
    await dialogue.play([{ text: strings.fogStart }]);
    const near = zone.monsters.map(adventure.monster), { elements } = adventure.fighter();
    const fair = near.filter((foe) => elements.some((own) => config.matchups[own][foe.element] >= 1)), foes = fair.length ? fair : near; // not one that resists his staff
    const outcome = await fight(foes[Math.floor(Math.random() * foes.length)], null, true);
    if (outcome !== "win") { later = spot; hud.toast(strings.fogAgain); return; }
    fog.light();
    const { badges } = config.fogLantern;
    adventure.memory.state.badges += badges;
    map.setFoggy(null);
    showGoal();
    save();
    sound.play("level-up");
    await dialogue.play([{ ...(story.followers().includes("bubble") ? { speaker: "bubble", portraitMood: "happy" } : {}), text: strings.fogLit(badges) }]);
    hud.toast(strings.badgesGot(badges));
  }

  function save() {
    if (!map) return;
    const place = floor ? floor.outside : { zone: zone.id, at: map.heroAt, rest: map.lastRest.spot }; // inside the tower: saved at its door
    saveGame({ ...place, lanterns: [...known], adventure: adventure.toSave(), story: story.toSave(), tower: tower.toSave(), fog: fog.toSave(), jobs: jobs.toSave() });
  }

  const talked = new Map(); // scene id -> how often, for people with more than one thing to say (scene.chats)

  /** A present in a scene: { gold, potions: { id: count } }. */
  function give({ gold = 0, potions = {} }) {
    adventure.trade.earn(gold);
    for (const [id, count] of Object.entries(potions)) adventure.trade.givePotions(id, count);
    const [first] = Object.keys(potions);
    sound.play("item");
    hud.toast(strings.giftGot([...Object.entries(potions).map(([id, count]) => `${count} ${tradeData.potions[id].name}`), ...(gold ? [strings.giftGold(gold)] : [])].join(", ")), `assets/icons/${first ? tradeData.potions[first].picture : tradeData.coin}.png`);
  }

  async function playScene(trigger) {
    const scene = story.find(trigger);
    if (!scene) return;
    const turn = talked.get(scene.id) ?? 0;
    talked.set(scene.id, turn + 1);
    await dialogue.play(scene.chats ? scene.chats[turn % scene.chats.length] : scene.lines);
    const gained = story.finish(scene);
    if (scene.gift) give(scene.gift);
    map.followStory();
    newJobs();
    showGoal();
    if (gained.length) sound.play("item");
    for (const id of gained) hud.toast(strings.gotItem(data.items[id].name), `assets/icons/items/${id}.png`);
    if (!scene.battle) save(); // with a battle: saved after it
    if (scene.opens) { await workshop.open(save, scene.opens, { id: scene.trigger.who, name: story.nameOf(scene.trigger.who) }); save(); }
    if (scene.battle) await fight(adventure.monster(scene.battle));
    if (scene.goToZone) { const next = data.zones.find((z) => z.id === scene.goToZone); await goTo(next, next.restSpots[0]); }
  }

  /** met = the roaming monster on the map; none for a story monster. quick = the battle against the clock, Khang alone (reflex-scene.js). Gives the outcome. */
  async function fight(found, met = null, quick = false) {
    const monster = floor ? found : adventure.toughen(found); // the tower has its own growth, floor by floor
    const twist = floor?.info.twist ?? {};
    const couldForge = adventure.trade.canForgeAny();
    const kind = quick ? "reflex" : "battle", rightBefore = rightAnswers();
    map.scene.pause();
    sound.play("encounter");
    sound.music("battle");
    await flash(false);
    hud.show(false); zoneName.hidden = true;
    map.scene.setVisible(false); // stays paused behind the battle
    const friends = twist.alone || quick ? [] : story.followers().map((id) => { const { overworld, element, attackLine } = data.characters[id]; return { id, sprite: overworld, element, attackLine, share: adventure.friendShare(id, element) }; });
    const outcome = await new Promise((onEnd) => {
      game.scene.start(kind, { monster, friends, echoCharge: twist.echoCharge, background: monster.background ?? look.background, adventure, config, gearData, tradeData, bag, panel, spellCanvas, sound, heroName: story.nameOf("hero"), allWords: words, onEnd, onProblem });
      flash(true);
    });
    await flash(false);
    await map.dressHero();
    game.scene.stop(kind);
    sound.music(look.music);
    const answers = Math.max(0, rightAnswers() - rightBefore);
    if (floor && outcome !== "win") { await leaveTower(strings.towerLost); await countJobs({ answers }); return outcome; } // lost in the tower: out at its door, already rested
    map.scene.setVisible(true).resume();
    map.afterBattle(outcome, met);
    hud.show(true);
    await flash(true);
    save();
    if (floor) { if (map.roamers.allBeaten()) await clearFloor(floor.info.gold); }
    else if (outcome === "win" && !quick) await playScene({ type: "battleWon", monster: monster.id });
    await countJobs({ answers });
    if (outcome === "win") await countJobs({ monster, zone: zone.id });
    if (!couldForge && adventure.trade.canForgeAny()) hud.toast(strings.canForge);
    return outcome;
  }

  function flash(out) {
    flashBox.hidden = true; void flashBox.offsetWidth; // starts the animation again
    flashBox.className = out ? "out" : ""; flashBox.hidden = false;
    return wait(out ? 350 : 550).then(() => { if (out) flashBox.hidden = true; });
  }

  async function leave(exit) {
    if (floor) return inTower(exit.spot);
    if (!story.isOpen(exit)) await dialogue.play([{ speaker: "hero", portraitMood: "worried", text: exit.locked }]);
    else {
      const next = data.zones.find((z) => z.id === exit.to);
      if (exit.to === "tower") await enterTower();
      else if (next.ready) await goTo(next);
      else await dialogue.play([{ text: strings.zoneNotReady(next.name) }]);
    }
  }

  /** To another zone, through its door; or, flying, to one of its lanterns. */
  async function goTo(next, lantern = null, from = zone.id) {
    await flash(false);
    hud.show(false);
    arrive(await openZone(next, lantern ? {} : { from }));
    if (lantern) map.jumpTo(lantern);
    save();
    await flash(true);
    await playScene({ type: "enterZone", zone: zone.id });
  }

  // ---- Tháp Thử Thách (rules in tower.js, numbers in data/tower.json) ----

  /** At the tower door: the floor to start from (1, or above a boss he beat), then up. */
  async function enterTower() {
    const starts = tower.starts();
    let number = starts[0];
    if (starts.length > 1) {
      const chosen = await travel.choose([{ name: strings.towerName, lanterns: starts.map((n) => ({ spot: String(n), name: strings.towerFloor(n) })) }], null);
      if (!chosen) return;
      number = Number(chosen);
    }
    const [x, y] = map.setup.map.spots[map.inside]; // saved below the door, out of its reach
    const outside = { zone: zone.id, at: { x, y: y + config.walking.exitReach + 30 }, rest: map.lastRest.spot };
    await climb(number, outside);
  }

  /** To a floor: its room, then what the notice board says. */
  async function climb(number, outside) {
    const info = tower.floor(number), band = data.zones.find((z) => z.id === info.band.zone);
    const { map: room, foes } = tower.room(info);
    room.look = (await readJson(`data/maps/${band.id}.json`)).look;
    const exits = ["down", "up", "board", ...(info.twist.treasure ? ["chest"] : [])].map((spot) => ({ spot, to: spot, needs: [] }));
    const here = { id: "tower", name: strings.towerFloor(number), people: [], guards: [], restSpots: [], monsters: [], exits };
    await flash(false);
    hud.show(false);
    floor = { info, done: false, chestOpen: false, outside };
    arrive(await openZone(here, { map: room, foes }));
    zoneName.textContent = `${strings.towerName} · ${strings.towerFloor(number)}`;
    zoneName.classList.add("long");
    save();
    await flash(true);
    await readBoard();
    if (info.twist.rest) { adventure.rest(); sound.play("rest"); hud.toast(strings.rested); await clearFloor(info.gold); }
  }

  const readBoard = () => dialogue.play([{ text: strings.towerBoard(floor.info.number, floor.info.twist.name, floor.info.twist.text) }]);

  /** Nobody left to beat (or the chest is open): gold, maybe a new lantern, and the stairs up. */
  async function clearFloor(gold) {
    floor.done = true;
    adventure.trade.earn(gold);
    const { newBest, lantern } = tower.cleared(floor.info.number, today());
    sound.play("item");
    hud.toast(strings.floorCleared(gold, newBest));
    if (lantern) await dialogue.play([{ speaker: "knight", portraitMood: "happy", text: strings.towerLantern(floor.info.number + 1) }]);
    save();
    await countJobs({ tower: true });
  }

  /** He walked onto something in the room. */
  async function inTower(spot) {
    const { info } = floor;
    if (spot === "down") return leaveTower(null);
    if (spot === "board") return readBoard();
    if (spot === "chest") {
      if (floor.chestOpen) return dialogue.play([{ text: strings.chestEmpty }]);
      floor.chestOpen = true;
      return clearFloor(info.gold * info.twist.treasure);
    }
    if (!floor.done) return dialogue.play([{ text: info.twist.treasure ? strings.towerOpenChest : strings.towerBeatFirst }]);
    const next = info.number + 1;
    if (tower.canEnter(next, today()) === "tired") return dialogue.play([{ speaker: "knight", portraitMood: "happy", text: strings.towerTired(tower.rules.dailyFloors) }]);
    await climb(next, floor.outside);
  }

  /** Down to the town, at the tower door. why = what to tell him (he lost), or null. */
  async function leaveTower(why) {
    const town = data.zones.find((z) => z.id === floor.outside.zone);
    floor = null;
    await goTo(town, null, "tower");
    if (why) await dialogue.play([{ speaker: "knight", portraitMood: "neutral", text: why }]);
  }

  /** From the lantern he stands by to another one he knows. */
  async function fly(here) {
    const places = data.zones.filter((z) => z.restSpots.some((spot) => known.has(spot))).map((z) => ({
      act: z.act, name: z.name, lanterns: z.restSpots.filter((spot) => known.has(spot)).map((spot) => ({ spot, name: lanternName(spot) })),
    }));
    const spot = await travel.choose(places, here, fog.spot());
    if (!spot || spot === here) return;
    sound.play("rest");
    const next = zoneOf(spot);
    if (next.id !== zone.id) return goTo(next, spot);
    await flash(false);
    map.jumpTo(spot);
    save();
    await flash(true);
  }

  /** Khang stands in a zone: its music, its people, its goal. */
  function arrive(mapScene) {
    map = mapScene;
    ({ zone } = map.setup);
    ({ look } = map.setup.map);
    map.still = true;
    sound.music(look.music);
    newJobs();
    comeFog();
    map.setFoggy(zone.restSpots.includes(fog.spot()) ? fog.spot() : null);
    showGoal();
    hud.show(true);
    zoneName.textContent = zone.name;
    zoneName.classList.toggle("long", zone.name.length > 18);
    zoneName.hidden = true; void zoneName.offsetWidth; // starts the animation again
    zoneName.hidden = false;
  }

  // Leaving the page or locking the iPad: keep everything up to now.
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") save(); });
  window.addEventListener("pagehide", save);

  return {
    save, // Bố's notebook saves a word he marks known
    async start(mapScene) {
      arrive(mapScene);
      setBusy(true);
      busy = false;
      await lead(() => playScene({ type: "enterZone", zone: zone.id }));
      if (adventure.canImproveAny()) setTimeout(() => hud.toast(strings.pointsWaiting), 3600);
    },
    openBag: () => lead(async () => { await bag.open(); save(); }),
    // What the map reports:
    onMeet: (met) => lead(() => fight(met.home, met)),
    onTouch: (spot) => lead(() => playScene({ type: "touch", spot, zone: zone.id })),
    onStairs: (end) => lead(async () => { await flash(false); map.climbTo(end); save(); await flash(true); }),
    onExit: (exit) => lead(() => leave(exit)),
    /** Does one of today's jobs send him to this person? */
    isWanted: (who, zoneId) => Boolean(jobs.carryTo(who, zoneId)),
    onNear: (person, lantern, board) => {
      if (busy) return;
      if (lantern && !known.has(lantern)) { known.add(lantern); save(); }
      if (lantern !== later) later = null;
      if (person) hud.setTalk({ name: story.nameOf(person), go: () => lead(() => talkTo(person)) });
      else if (board) hud.setTalk({ label: strings.jobBoard, go: () => lead(readJobs) });
      else if (lantern && lantern === fog.spot() && lantern !== later) hud.setTalk({ label: strings.fogButton, go: () => lead(() => lightLantern(lantern)) });
      else if (lantern && known.size > 1) hud.setTalk({ label: strings.flyButton, go: () => lead(() => fly(lantern)) });
      else hud.setTalk(null);
    },
    onRest: (spot) => { known.add(spot); save(); },
  };
}
