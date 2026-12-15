// Starts the game: reads the data files, opens the zone the story starts in, and goes to battle and back.
// Add ?debug to the address to see the speed (fps) and what blocks the way.
import { createAdventure } from "./adventure.js";
import { createBattlePanel } from "./battle-panel.js";
import { BattleScene } from "./battle-scene.js";
import { createControls } from "./controls.js";
import { createHud } from "./hud.js";
import { MapScene } from "./map-scene.js";
import { strings } from "./strings.js";

const $ = (id) => document.getElementById(id);
const debug = new URLSearchParams(location.search).has("debug");

async function readJson(file) {
  const answer = await fetch(file);
  if (!answer.ok) throw new Error(`${file}: ${answer.status}`);
  const data = await answer.json();
  return Object.fromEntries(Object.entries(data).filter(([key]) => !key.startsWith("_"))); // _note = for people
}

function showError(problem) {
  console.error(problem);
  $("notice").textContent = strings.loadFailed;
}

async function start() {
  $("notice").textContent = strings.loading;
  $("rotate").firstElementChild.textContent = strings.rotate;
  const [config, objectTypes, story] = await Promise.all(["data/config.json", "data/objects.json", "story/act-1.json"].map(readJson));
  const zone = story.zones.find((z) => z.id === story.startZone);
  const [map, wordFile] = await Promise.all([`data/maps/${zone.id}.json`, config.words.file].map(readJson));
  const words = wordFile.words.filter((w) => config.words.acts.includes(w.act));

  const heroName = story.characters.hero.name;
  const adventure = createAdventure({ config, monsters: story.monsters, words });
  const controls = createControls({ area: $("touch"), stick: $("stick"), radius: config.walking.stickRadius, dead: config.walking.stickDead });
  const hud = createHud({ root: $("hud"), toastBox: $("toast"), heroName, adventure });
  const panel = createBattlePanel({ root: $("battle"), elements: config.elements });

  // Canvas and camera: ART-CONTRACT.md section A.
  const game = new Phaser.Game({
    type: Phaser.AUTO, parent: "game", width: 1024, height: 768, backgroundColor: "#181615",
    pixelArt: true, antialias: false, roundPixels: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    banner: false, audio: { noAudio: true }, scene: [],
  });

  function flash(out) {
    const box = $("flash");
    box.hidden = true; void box.offsetWidth;
    box.className = out ? "out" : ""; box.hidden = false;
    return new Promise((done) => setTimeout(() => { if (out) box.hidden = true; done(); }, out ? 350 : 550));
  }

  let fighting = false;
  async function onMeet(met) {
    if (fighting) return;
    fighting = true;
    controls.pause(true);
    const mapScene = game.scene.getScene("map");
    mapScene.scene.pause();
    await flash(false);
    hud.show(false); $("zone-name").hidden = true;
    mapScene.scene.setVisible(false); // stays paused behind the battle
    const onEnd = async (outcome) => {
      await flash(false);
      game.scene.stop("battle");
      mapScene.scene.setVisible(true).resume();
      mapScene.afterBattle(outcome, met);
      hud.show(true); controls.pause(false); fighting = false;
      flash(true);
    };
    game.scene.start("battle", { monster: met.home, adventure, config, panel, heroName, allWords: words, onEnd, onProblem: showError });
    flash(true);
  }

  const onReady = (scene) => {
    fitStage(game);
    game.scale.on("resize", () => fitStage(game));
    window.addEventListener("resize", () => setTimeout(() => fitStage(game), 100));
    scene.events.on("update", hud.update);
    $("notice").textContent = "";
    $("game").className = "ready";
    $("zone-name").textContent = zone.name;
    $("zone-name").hidden = false;
    hud.show(true);
    if (debug) showDebug(scene, { adventure, game, onMeet });
  };
  game.scene.add("battle", BattleScene, false);
  game.scene.add("map", MapScene, true, { config, objectTypes, zone, map, controls, adventure, hud, debug, onReady, onError: showError, onMeet });
}

/** Lays the HTML stage exactly over the game picture. */
function fitStage(game) {
  const { left, top, width } = game.canvas.getBoundingClientRect();
  $("stage").style.transform = `translate(${left}px, ${top}px) scale(${width / 1024})`;
}

function showDebug(scene, parts) {
  Object.assign(window, { mapScene: scene, debugParts: parts }); // for tests in the browser console
  $("debug").hidden = false;
  let slowest = Infinity;
  setTimeout(() => setInterval(() => {
    const fps = scene.game.loop.actualFps;
    slowest = Math.min(slowest, fps);
    const { x, y } = scene.heroAt;
    $("debug").textContent = `fps ${fps.toFixed(0)}  min ${slowest.toFixed(0)}  x ${x.toFixed(0)}  y ${y.toFixed(0)}`;
  }, 500), 3000);
}

window.addEventListener("error", (e) => showError(e.error ?? e.message));
start().catch(showError);
