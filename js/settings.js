// The wheel button: sound on or off, the saved game as a file (to keep it safe or take it to another iPad), and Bố's word notebook.
// The game still saves itself; the file is a copy of the last save.
import { exportGame, keepImported, readImported } from "./save.js";
import { strings } from "./strings.js";

const element = (tag, className, text) => Object.assign(document.createElement(tag), { className, textContent: text ?? "" });
const press = (button, act) => button.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); act(); });

/** button = the wheel; root = the box it opens; sound from sound.js. setGame(game, wordReport) once the game runs: it waits while the box is open. */
export function createSettings({ button, root, sound }) {
  let game = null, wordReport = null, chosen = null; // chosen = the game from a file, waiting for the second tap
  const title = element("div", "title", strings.settings);
  const soundButton = element("button", "panel wood");
  const saveButton = element("button", "panel wood", strings.saveToFile);
  const openButton = element("button", "panel wood", strings.openFile);
  const closeButton = element("button", "panel wood", strings.close);
  const notebookButton = element("button", "panel wood", strings.notebook);
  const note = element("p", "note");
  // An iPad opens the file chooser only when the finger touches the file field itself (a field opened by code does
  // nothing), so a see-through file field lies over the button until a file is chosen.
  const picker = Object.assign(document.createElement("input"), { type: "file", accept: ".json,application/json,text/plain", className: "picker" });
  const openBox = element("div", "open-box");
  openBox.append(openButton, picker);
  const front = [title, soundButton, saveButton, openBox, notebookButton, note, closeButton];
  root.replaceChildren(...front);

  const showSound = () => { soundButton.textContent = sound.isOn() ? strings.soundIsOn : strings.soundIsOff; };
  const say = (text) => { note.textContent = text; };
  const showOpen = () => { openButton.textContent = chosen ? strings.openSure(chosen.adventure.level) : strings.openFile; picker.hidden = !!chosen; };
  function open() {
    root.classList.remove("wide"); root.replaceChildren(...front);
    chosen = null; say(""); showSound();
    showOpen();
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
    if (!chosen) return; // the file field over the button takes the tap
    if (!keepImported(chosen)) return say(strings.cannotKeep);
    location.reload(); // starts again with the game from the file
  }
  picker.addEventListener("change", async () => {
    const file = picker.files[0];
    picker.value = "";
    if (!file) return;
    chosen = readImported(await file.text());
    showOpen();
    say(chosen ? strings.openWarning : strings.notASave);
  });

  press(button, () => (root.hidden ? open() : close()));
  press(soundButton, () => { sound.toggle(); showSound(); });
  press(saveButton, saveToFile);
  press(openButton, openFile);
  press(closeButton, close);
  press(notebookButton, () => showNotebook());
  picker.addEventListener("pointerdown", (e) => e.stopPropagation()); // no preventDefault: the iPad must see this tap
  root.addEventListener("pointerdown", (e) => e.stopPropagation());
  button.ariaLabel = strings.settings;
  button.hidden = false;
  /** Bố's notebook: how many words Khang learned, each day's answers, and every word he met. */
  function showNotebook() {
    if (!wordReport) return;
    const { battle, badges, openLevel, words, days } = wordReport(), book = strings.book;
    const mastered = words.filter((w) => w.mastered).length, seen = words.filter((w) => w.seen).length;
    const back = element("button", "panel wood", strings.back);
    press(back, open);
    const sum = (list) => list.reduce((a, b) => a + b, 0);
    const lastDays = Object.keys(days).sort().reverse().slice(0, 7).map((day) => {
      const { asked, right } = days[day];
      return element("p", "", book.day(day, asked, Math.round((right / asked) * 100)));
    });
    const table = element("table", "words");
    const head = element("tr");
    head.append(...book.columns.map((name) => element("th", "", name)));
    table.append(head);
    const order = (w) => (w.mastered ? 1 : 0);
    for (const w of words.filter((one) => one.seen).sort((a, b) => order(a) - order(b) || sum(b.wrong) - sum(a.wrong))) {
      const row = element("tr", w.mastered ? "done" : "");
      row.append(element("td", "", `${w.word.en} · ${w.word.vi}`), element("td", "", String(w.level)), element("td", "", w.mastered ? book.learned : book.stage(w.stage)),
        element("td", "", w.right.join(" / ")), element("td", "", w.wrong.join(" / ")));
      table.append(row);
    }
    const list = element("div", "notebook");
    list.append(element("p", "", book.summary(battle, mastered, seen - mastered, words.length - seen, badges, openLevel)), element("p", "small", book.stages),
      element("div", "name", book.days), ...(lastDays.length ? lastDays : [element("p", "", book.noDays)]), element("div", "name", book.words), table);
    root.classList.add("wide");
    root.replaceChildren(element("div", "title", strings.notebook), list, back);
  }

  return { setGame: (running, report) => { game = running; wordReport = report; } };
}
