// The wheel button: sound on or off, and the saved game as a file (to keep it safe or take it to another iPad).
// The game still saves itself; the file is a copy of the last save.
import { exportGame, keepImported, readImported } from "./save.js";
import { strings } from "./strings.js";

const element = (tag, className, text) => Object.assign(document.createElement(tag), { className, textContent: text ?? "" });
const press = (button, act) => button.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); act(); });

/** button = the wheel; root = the box it opens; sound from sound.js. setGame(game) once the game runs: it waits while the box is open. */
export function createSettings({ button, root, sound }) {
  let game = null, chosen = null; // chosen = the game from a file, waiting for the second tap
  const title = element("div", "title", strings.settings);
  const soundButton = element("button", "panel wood");
  const saveButton = element("button", "panel wood", strings.saveToFile);
  const openButton = element("button", "panel wood", strings.openFile);
  const closeButton = element("button", "panel wood", strings.close);
  const note = element("p", "note");
  const picker = Object.assign(document.createElement("input"), { type: "file", accept: ".json,application/json", hidden: true });
  root.replaceChildren(title, soundButton, saveButton, openButton, note, closeButton, picker);

  const showSound = () => { soundButton.textContent = sound.isOn() ? strings.soundIsOn : strings.soundIsOff; };
  const say = (text) => { note.textContent = text; };
  function open() {
    chosen = null; say(""); showSound();
    openButton.textContent = strings.openFile;
    root.hidden = false;
    if (game && !game.isPaused) game.pause();
  }
  function close() {
    root.hidden = true;
    if (game?.isPaused) game.resume();
  }

  function saveToFile() {
    const saved = exportGame();
    if (!saved) return say(strings.nothingSaved);
    const day = new Date(), two = (n) => String(n).padStart(2, "0");
    const name = `khang-${day.getFullYear()}-${two(day.getMonth() + 1)}-${two(day.getDate())}-${strings.levelInFile}${saved.level}.json`;
    const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([saved.text], { type: "application/json" })), download: name });
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    say(strings.savedToFile(name));
  }

  function openFile() {
    if (!chosen) return picker.click();
    if (!keepImported(chosen)) return say(strings.cannotKeep);
    location.reload(); // starts again with the game from the file
  }
  picker.addEventListener("change", async () => {
    const file = picker.files[0];
    picker.value = "";
    if (!file) return;
    chosen = readImported(await file.text());
    if (!chosen) return say(strings.notASave);
    openButton.textContent = strings.openSure(chosen.adventure.level);
    say(strings.openWarning);
  });

  press(button, () => (root.hidden ? open() : close()));
  press(soundButton, () => { sound.toggle(); showSound(); });
  press(saveButton, saveToFile);
  press(openButton, openFile);
  press(closeButton, close);
  root.addEventListener("pointerdown", (e) => e.stopPropagation());
  button.ariaLabel = strings.settings;
  button.hidden = false;
  return { setGame: (running) => { game = running; } };
}
