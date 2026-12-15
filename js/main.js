// Starts the game: reads the data files, then opens the zone the story starts in.
// Add ?debug to the address to see the speed (fps) and what blocks the way.
import { strings } from "./strings.js";
import { createControls } from "./controls.js";
import { MapScene } from "./map-scene.js";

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
  const map = await readJson(`data/maps/${zone.id}.json`);
  const controls = createControls({ area: $("touch"), stick: $("stick"), radius: config.walking.stickRadius, dead: config.walking.stickDead });

  const onReady = (scene) => {
    $("notice").textContent = "";
    $("game").className = "ready";
    $("zone-name").textContent = zone.name;
    $("zone-name").hidden = false;
    if (debug) showDebug(scene);
  };
  // Canvas and camera: ART-CONTRACT.md section A.
  const game = new Phaser.Game({
    type: Phaser.AUTO, parent: "game", width: 1024, height: 768, backgroundColor: "#181615",
    pixelArt: true, antialias: false, roundPixels: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    banner: false, audio: { noAudio: true }, scene: [],
  });
  game.scene.add("map", MapScene, true, { config, objectTypes, zone, map, controls, debug, onReady, onError: showError });
}

function showDebug(scene) {
  window.mapScene = scene; // for tests in the browser console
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
