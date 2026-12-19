// Bố's notebook: how many words Khang learned, each day's answers, and every word he met.
// Drawn in the game (settings.js) and on its own page (notebook.html).
import { strings } from "./strings.js";

const element = (tag, className, text) => Object.assign(document.createElement(tag), { className, textContent: text ?? "" });
const sum = (list) => list.reduce((a, b) => a + b, 0);

/** report = wordMemory.report(). Returns the notebook as one element. */
export function drawNotebook({ battle, badges, pack, words, days }) {
  const book = strings.book;
  const mastered = words.filter((w) => w.mastered).length, seen = words.filter((w) => w.seen).length;
  const lastDays = Object.keys(days).sort().reverse().slice(0, 7).map((day) => {
    const { asked, right } = days[day];
    return element("p", "", book.day(day, asked, Math.round((right / asked) * 100)));
  });
  const table = element("table", "words");
  const head = element("tr");
  head.append(...book.columns.map((name) => element("th", "", name)));
  table.append(head);
  const order = (w) => (w.inPack ? 0 : w.mastered ? 2 : 1); // the pack first, learned words last
  for (const w of words.filter((one) => one.seen).sort((a, b) => order(a) - order(b) || sum(b.wrong) - sum(a.wrong))) {
    const row = element("tr", w.mastered ? "done" : w.inPack ? "pack" : "");
    row.append(element("td", "", `${w.word.en} · ${w.word.vi}`), element("td", "", String(w.level)), element("td", "", w.mastered ? book.learned : book.stage(w.stage)),
      element("td", "", w.right.join(" / ")), element("td", "", w.wrong.join(" / ")));
    table.append(row);
  }
  const list = element("div", "notebook");
  list.append(element("p", "", book.summary(battle, mastered, seen - mastered, words.length - seen, badges)),
    element("p", "", pack.size ? book.pack(pack.number, pack.done, pack.size, words.filter((w) => w.inPack).map((w) => w.word.en).join(", ")) : book.noPack), element("p", "small", book.stages),
    element("div", "name", book.days), ...(lastDays.length ? lastDays : [element("p", "", book.noDays)]), element("div", "name", book.words), table);
  return list;
}
