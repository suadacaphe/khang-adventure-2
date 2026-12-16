// The talking box: picture, name, and a line that writes itself. A tap goes on.
const LETTERS_PER_SECOND = 45, LETTERS_PER_SOUND = 4;

export function createDialogue({ root, characters, nameOf, sound }) {
  root.innerHTML = '<img alt=""><div class="panel speech"><div class="who"></div><p><span></span><span class="unread"></span></p><i class="more"></i></div>';
  const [picture, box] = root.children;
  const [who, line, more] = box.children;
  const [read, unread] = line.children;
  let tap = null;

  root.addEventListener("pointerdown", (e) => { e.preventDefault(); tap?.(); });
  window.addEventListener("keydown", (e) => {
    if (root.hidden || e.repeat || !["Space", "Enter", "KeyA"].includes(e.code)) return;
    e.preventDefault(); tap?.();
  });

  function show({ speaker, portraitMood, text }) {
    const hasPicture = speaker && characters[speaker].portraits.includes(portraitMood);
    root.className = [speaker ? "" : "teller", speaker === "hero" ? "left" : "right", hasPicture ? "" : "no-picture"].join(" ");
    if (hasPicture) picture.src = `assets/portraits/${speaker}-${portraitMood}.png`;
    picture.hidden = !hasPicture;
    who.textContent = speaker ? nameOf(speaker) : "";
    return new Promise((done) => {
      const start = performance.now();
      let whole = false, sounded = -1;
      const write = () => {
        const count = whole ? text.length : Math.floor(((performance.now() - start) / 1000) * LETTERS_PER_SECOND);
        const beat = Math.floor(count / LETTERS_PER_SOUND);
        if (beat !== sounded && count < text.length) { sounded = beat; sound.play("letter"); }
        read.textContent = text.slice(0, count);
        unread.textContent = text.slice(count); // takes its room already, so words do not jump to the next row
        if (count >= text.length) { whole = true; clearInterval(timer); }
        more.hidden = !whole;
      };
      const timer = setInterval(write, 30);
      tap = () => { if (!whole) { whole = true; write(); } else { tap = null; sound.play("tap"); done(); } };
      write();
    });
  }

  return {
    /** Shows the lines one by one; done when the last one was tapped away. */
    async play(lines) {
      for (const { speaker, portraitMood } of lines) if (portraitMood) new Image().src = `assets/portraits/${speaker}-${portraitMood}.png`;
      root.hidden = false;
      for (const item of lines) await show(item);
      root.hidden = true;
    },
  };
}
