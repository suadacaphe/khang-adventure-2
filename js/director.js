// Leads the game: map -> talking -> battle -> map, and saves along the way.
import { saveGame } from "./save.js";
import { strings } from "./strings.js";

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

export function createDirector({ game, config, gearData, tradeData, data, words, bag, workshop, story, adventure, controls, hud, panel, spellCanvas, dialogue, sound, openZone, flashBox, zoneName, onProblem }) {
  let map = null; // the MapScene, once it is ready
  let zone = null, look = null; // where he is, and how it looks and sounds there ("look" in data/maps/)
  let busy = true;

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

  function save() {
    if (map) saveGame({ zone: zone.id, at: map.heroAt, rest: map.lastRest.spot, adventure: adventure.toSave(), story: story.toSave() });
  }

  async function playScene(trigger) {
    const scene = story.find(trigger);
    if (!scene) return;
    await dialogue.play(scene.lines);
    const gained = story.finish(scene);
    map.followStory();
    hud.setGoal(story.goal());
    if (gained.length) sound.play("item");
    for (const id of gained) hud.toast(strings.gotItem(data.items[id].name), `assets/icons/items/${id}.png`);
    if (!scene.battle) save(); // with a battle: saved after it
    if (scene.opens === "workshop") { await workshop.open(save); save(); }
    if (scene.battle) await fight(adventure.monster(scene.battle));
  }

  /** met = the roaming monster on the map; none for a story monster. */
  async function fight(monster, met = null) {
    const couldForge = adventure.trade.canForgeAny();
    map.scene.pause();
    sound.play("encounter");
    sound.music("battle");
    await flash(false);
    hud.show(false); zoneName.hidden = true;
    map.scene.setVisible(false); // stays paused behind the battle
    const friends = story.followers().map((id) => { const { overworld, element, attackLine } = data.characters[id]; return { id, sprite: overworld, element, attackLine }; });
    const outcome = await new Promise((onEnd) => {
      game.scene.start("battle", { monster, friends, background: look.background, adventure, config, gearData, tradeData, bag, panel, spellCanvas, sound, heroName: story.nameOf("hero"), allWords: words, onEnd, onProblem });
      flash(true);
    });
    await flash(false);
    await map.dressHero();
    game.scene.stop("battle");
    sound.music(look.music);
    map.scene.setVisible(true).resume();
    map.afterBattle(outcome, met);
    hud.show(true);
    await flash(true);
    save();
    if (outcome === "win") await playScene({ type: "battleWon", monster: monster.id });
    if (!couldForge && adventure.trade.canForgeAny()) hud.toast(strings.canForge);
  }

  function flash(out) {
    flashBox.hidden = true; void flashBox.offsetWidth; // starts the animation again
    flashBox.className = out ? "out" : ""; flashBox.hidden = false;
    return wait(out ? 350 : 550).then(() => { if (out) flashBox.hidden = true; });
  }

  async function leave(exit) {
    if (!story.isOpen(exit)) await dialogue.play([{ speaker: "hero", portraitMood: "worried", text: exit.locked }]);
    else {
      const next = data.zones.find((z) => z.id === exit.to);
      if (next.ready) await goTo(next);
      else await dialogue.play([{ text: strings.zoneNotReady(next.name) }]);
    }
  }

  async function goTo(next) {
    await flash(false);
    hud.show(false);
    const from = zone.id;
    arrive(await openZone(next, { from }));
    save();
    await flash(true);
    await playScene({ type: "enterZone", zone: zone.id });
  }

  /** Khang stands in a zone: its music, its people, its goal. */
  function arrive(mapScene) {
    map = mapScene;
    ({ zone } = map.setup);
    ({ look } = map.setup.map);
    map.still = true;
    sound.music(look.music);
    hud.setGoal(story.goal());
    hud.show(true);
    zoneName.textContent = zone.name;
    zoneName.hidden = true; void zoneName.offsetWidth; // starts the animation again
    zoneName.hidden = false;
  }

  // Leaving the page or locking the iPad: keep everything up to now.
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") save(); });
  window.addEventListener("pagehide", save);

  return {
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
    onExit: (exit) => lead(() => leave(exit)),
    onNear: (person) => { if (!busy) hud.setTalk(person && { name: story.nameOf(person), go: () => lead(() => playScene({ type: "talk", who: person, zone: zone.id })) }); },
    onRest: save,
  };
}
