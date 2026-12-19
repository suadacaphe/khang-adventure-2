// notebook.html: Bố reads the notebook on his own phone while Khang plays. No server: the words come from a save file
// (Khang's iPad: wheel button -> "Lưu ra file", sent over by AirDrop). On Khang's own iPad it shows the save kept there.
import { drawNotebook } from "./notebook-view.js";
import { loadGame, readImported } from "./save.js";
import { strings } from "./strings.js";
import { createWordMemory } from "./word-memory.js";

const $ = (id) => document.getElementById(id);
const text = strings.notebookPage;
const readJson = (path) => fetch(path, { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error(path); return r.json(); });

async function start() {
  document.title = strings.notebook;
  $("title").textContent = strings.notebook;
  $("hint").textContent = text.hint;
  $("choose-label").textContent = text.choose;
  const status = $("status"), book = $("book");

  let words, rules, groups;
  try {
    const config = await readJson("data/config.json");
    const wordFile = await readJson(config.words.file);
    ({ words } = wordFile); rules = config.words; groups = wordFile.lookAlike;
  } catch { status.textContent = text.cannotLoad; return; }

  function show(saved, label) {
    const memory = createWordMemory({ words, rules, groups });
    memory.load(saved.adventure.words);
    status.textContent = label;
    book.replaceChildren(drawNotebook(memory.report()));
  }

  const here = loadGame();
  if (here) show(here, text.thisDevice(here.adventure.level));
  else status.textContent = text.nothing;

  $("choose").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // the same file can be chosen again after a new AirDrop
    if (!file) return;
    status.textContent = text.loading;
    const saved = readImported(await file.text());
    if (!saved) { status.textContent = strings.notASave; return; }
    const when = new Date(file.lastModified).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });
    show(saved, text.fromFile(file.name, when, saved.adventure.level));
  });
}

start();
