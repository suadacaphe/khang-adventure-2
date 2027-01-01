// The box of Bảng Nhờ Việc: today's three notes and the stamp card. js/jobs.js has the rules, director.js opens it.
import { button, element } from "./element.js";
import { strings } from "./strings.js";

/** root = the box. */
export function createJobBoard({ root, jobs, stampsPerChest, nameOf, sound }) {
  const note = ({ job, count, need, done }) => {
    const card = element("div", done ? "note done" : "note"), face = element("img", "face"), text = element("div");
    face.src = `assets/portraits/${job.who}-happy.png`;
    face.addEventListener("error", () => { face.src = `assets/portraits/${job.who}-neutral.png`; }, { once: true });
    text.append(element("b", "", nameOf(job.who)), element("p", "", job.text));
    card.append(face, text, element("b", "count", done ? "✓" : `${count}/${need}`));
    return card;
  };
  return {
    /** Done when he closes it. */
    open() {
      return new Promise((done) => {
        const fresh = !jobs.state.taken, card = element("div", "stamps");
        for (let i = 0; i < stampsPerChest; i++) card.append(element("i", i < jobs.state.stamps ? "on" : "", i < jobs.state.stamps ? "✦" : ""));
        const close = button("stay", [fresh ? strings.jobsTake : strings.close], () => { root.hidden = true; sound.play("tap"); done(); });
        root.replaceChildren(element("div", "title", strings.jobBoard), ...jobs.today().map(note), card, element("p", "hint", strings.jobsHint(stampsPerChest)), close);
        root.hidden = false;
      });
    },
  };
}
