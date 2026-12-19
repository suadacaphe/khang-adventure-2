// How the moves look: drawn on a canvas of their own, exactly over the game picture (1024 x 768), in blocks of 4 pixels.
// Only pictures here: what a move does is in data/config.json ("moves") and battle.js.

const BLOCK = 4;
const OUTLINE = "#262426";
const MOST_SPARKS = 260;
// From dark to light, all from assets/palette.json.
const COLORS = {
  water: ["#19547d", "#2e8ec3", "#4ebacc", "#8fe4de", "#fbf7e0"],
  fire: ["#5a0807", "#d7160e", "#f87d1c", "#fcbf1c", "#fddea2"],
  ice: ["#2282bd", "#5babb4", "#8fe4de", "#e2f6e4", "#fbf7e0"],
  wind: ["#506578", "#62b297", "#a8e1bb", "#e2f6e4", "#fbf7e0"],
  earth: ["#4b3523", "#633e23", "#8e695b", "#c8a78e", "#637f39"],
};
const STONE = [...COLORS.earth.slice(0, 4), "#e0c5ac"], MOSS = "#637f39";
const CLOUD = ["#506578", "#8b9ba2", "#a8e1bb", "#e2f6e4", "#fbf7e0"];

const snap = (v) => Math.round(v / BLOCK) * BLOCK;
const between = (a, b) => a + Math.random() * (b - a);
const any = (list) => list[Math.floor(Math.random() * list.length)];
const limit = (v, least = 0, most = 1) => Math.max(least, Math.min(most, v));

/** hero, foe = where they stand (x); ground = where their feet are (y). */
export function createSpellShow({ canvas, hero, foe, ground }) {
  const pen = canvas.getContext("2d");
  pen.imageSmoothingEnabled = false;
  const middle = ground - 50; // height at which spells fly
  const pictures = Object.fromEntries(["great-wave", "fire-dragon", "frost-mist", "ice-age", "tornado", "landslide"].map((id) => {
    const picture = new Image();
    picture.src = `assets/icons/moves/${id}.png`;
    return [id, picture];
  }));
  let t = 0, sparks = [], shaking = 0, frame = 0; // t = seconds since this move began

  // --- drawing tools ---
  function block(x, y, color, width = BLOCK, height = width) { pen.fillStyle = color; pen.fillRect(snap(x), snap(y), width, height); }

  function spark(x, y, count, colors, speed = 120, gravity = 0, life = 0.6, angle = null) {
    for (let i = 0; i < count && sparks.length < MOST_SPARKS; i++) {
      const way = angle ?? between(0, 2 * Math.PI), fast = between(speed * 0.2, speed);
      sparks.push({ x, y, vx: Math.cos(way) * fast, vy: Math.sin(way) * fast, gravity, life: between(life * 0.4, life), color: any(colors), size: Math.random() < 0.3 ? 8 : 4 });
    }
  }

  function ball(x, y, radius, colors) {
    for (let j = -radius; j <= radius; j += BLOCK) for (let i = -radius; i <= radius; i += BLOCK) {
      const edge = Math.hypot(i, j) / radius, light = Math.hypot(i + radius * 0.3, j + radius * 0.35) / radius;
      if (edge <= 1) block(x + i, y + j, edge > 0.86 ? OUTLINE : light < 0.3 ? colors[4] : light < 0.6 ? colors[3] : light < 0.95 ? colors[2] : colors[1]);
    }
  }

  function shape(points, color, outline = OUTLINE) {
    pen.beginPath();
    for (const [x, y] of points) pen.lineTo(snap(x), snap(y));
    pen.closePath();
    pen.fillStyle = color; pen.fill();
    if (outline) { pen.lineWidth = 4; pen.strokeStyle = outline; pen.stroke(); }
  }

  function crystal(x, y, width, height, lean) {
    const left = x - width / 2, right = x + width / 2, c = COLORS.ice, shoulder = y - height * 0.7;
    shape([[left, y], [left + lean * 0.7, shoulder], [x + lean, y - height], [right + lean * 0.7, shoulder], [right, y]], c[2]);
    shape([[x, y], [x + lean, y - height], [right + lean * 0.7, shoulder], [right, y]], c[1], null);
    block(x - width / 4 + lean * 0.5, y - height * 0.6, c[4], BLOCK, height * 0.25);
  }

  function blade(x, y, radius, tall = 1) {
    for (let a = -1.25; a < 1.25; a += 0.06) for (let w = 0; w < 5 * Math.cos(a); w++) {
      block(x + Math.cos(a) * (radius - w * BLOCK), y + Math.sin(a) * radius * tall, COLORS.wind[Math.max(1, 4 - w)]);
    }
  }

  function picture(id, x, y, width, height = width, alpha = 1) {
    pen.globalAlpha = alpha;
    pen.drawImage(pictures[id], snap(x - width / 2), snap(y - height), width, Math.max(1, height));
    pen.globalAlpha = 1;
  }

  // --- time and place ---
  const during = (from, to) => t >= from && t < to;
  const part = (from, to, ease = 2) => limit((t - from) / (to - from)) ** ease; // 0 -> 1
  const path = (share) => hero + 50 + (foe - hero - 70) * share; // from the staff to the monster

  /** A ball that grows at the staff, then flies: hits at `to`. */
  function throwBall(element, from, to, radius, height = () => 0) {
    if (!during(from - 0.25, to)) return;
    const share = part(from, to), x = path(share), y = middle + height(share), c = COLORS[element];
    ball(x, y, Math.max(8, radius * limit((t - from + 0.25) / 0.25)), c);
    spark(x, y, 2, c, 60, element === "fire" ? -200 : 100, 0.5, Math.PI + between(-0.6, 0.6));
  }

  // Every move: time = seconds, hits = when the monster is hit, draw = one picture at time t.
  const shows = {
    "water-ball": { time: 1, hits: [0.7], draw: () => throwBall("water", 0.3, 0.7, 22) },
    "healing-rain": { time: 1.7, hits: [1.5], draw() {
      if (during(0, 1.1)) {
        for (const [x, radius] of [[-32, 18], [0, 26], [32, 18]]) ball(hero + x, ground - 160, radius, CLOUD);
        for (let i = 0; i < 3; i++) sparks.push({ x: hero + between(-44, 44), y: ground - 140, vx: 0, vy: 260, gravity: 0, life: 0.5, color: any(COLORS.water.slice(2)), size: 4 });
      }
      throwBall("water", 1.1, 1.5, 22);
    } },
    "bubble-shield": { time: 1.2, hits: [1], draw: () => throwBall("water", 0.6, 1, 22) },
    "great-wave": { time: 1.8, hits: [1.15], draw() {
      if (!during(0.05, 1.7)) return;
      const x = hero - 220 + limit((t - 0.05) / 1.3) * 760, fade = limit((1.7 - t) * 4), c = COLORS.water;
      for (let i = hero - 294; i < x - 40; i += BLOCK) {
        const top = ground - 18 + Math.sin(i * 0.05 + t * 9) * 8;
        pen.globalAlpha = fade; block(i, top, c[4]);
        pen.globalAlpha = 0.7 * fade; block(i, top + 4, c[2], BLOCK, 34);
      }
      picture("great-wave", x, ground + 58, 256, 256, fade);
      spark(x + 70, ground - 130, 4, c, 180, 500, 0.7);
      shaking = 4;
    } },

    "fireball": { time: 1, hits: [0.7], draw: () => throwBall("fire", 0.3, 0.7, 22) },
    "embers": { time: 1.7, hits: [0.8], draw() {
      for (let i = 0; i < 3 && t < 0.8; i++) {
        const share = part(0.35 + i * 0.07, 0.8), turn = t * 6 + i * 2.1, wide = 34 * (1 - share);
        ball(path(share) + Math.cos(turn) * wide, middle + Math.sin(turn) * wide, 12, COLORS.fire);
      }
      if (t > 0.8) flames();
    } },
    "twin-fire": { time: 1.4, hits: [0.8, 1.2], draw() {
      throwBall("fire", 0.4, 0.8, 24, (share) => Math.sin(share * 2 * Math.PI) * 60);
      throwBall("fire", 0.8, 1.2, 24, (share) => -Math.sin(share * 2 * Math.PI) * 60);
    } },
    "fire-dragon": { time: 2, hits: [1.3], draw() {
      const way = foe - hero - 60, high = (u) => Math.sin(Math.max(0, u) * Math.PI) * 70;
      if (during(0, 1.5)) {
        const u = limit((t - 0.2) / 1.1), size = 64 * (1 + 2 * limit(t / 0.4));
        for (let i = 0; i < 10; i++) {
          const behind = Math.max(0, u * u - i * 0.024);
          if (sparks.length < MOST_SPARKS) sparks.push({ x: hero + 20 + way * behind + between(-16, 16), y: middle - 20 - high(u - i * 0.04) + between(-24, 24), vx: between(-60, 20), vy: between(-120, -20), gravity: -60, life: between(0.1, 0.35), color: any(COLORS.fire.slice(1)), size: any([4, 8, 12]) });
        }
        picture("fire-dragon", hero + 20 + way * u * u, middle - 30 - high(u) + size / 2, size);
        shaking = 2;
      }
      if (t > 1.3) flames();
    } },

    "ice-spike": { time: 1, hits: [0.7], draw() {
      if (!during(0.05, 0.7)) return;
      const x = path(part(0.3, 0.7)), y = middle, c = COLORS.ice;
      shape([[x - 34, y - 12], [x + 10, y - 14], [x + 42, y], [x + 10, y + 14], [x - 34, y + 12], [x - 20, y]], c[2]);
      shape([[x - 20, y], [x + 42, y], [x + 10, y + 14], [x - 34, y + 12]], c[1], null);
      block(x - 16, y - 8, c[4], 24, 4);
      spark(x - 30, y, 1, c, 40, 60, 0.5);
    } },
    "frost-mist": { time: 1.9, hits: [1.1], draw() {
      const x = path(part(0.2, 1, 1)), sway = Math.sin(t * 4) * 10, fade = 0.8 * limit((1.9 - t) * 4);
      picture("frost-mist", x - 40 + sway, middle + 54, 128, 128, fade);
      picture("frost-mist", x + 36 - sway, middle + 88, 128, 128, fade);
      spark(x + between(-60, 60), middle - 60, 1, COLORS.ice, 20, 90, 1);
    } },
    "ice-cage": { time: 2, hits: [0.6], draw() {
      const c = COLORS.ice, top = ground - limit((t - 0.3) / 0.3) * 150;
      if (during(0.3, 1.8)) {
        pen.globalAlpha = 0.55;
        shape([[foe - 72, ground + 8], [foe - 72, top + 20], [foe - 40, top], [foe + 74, top], [foe + 74, ground + 8]], c[2]);
        pen.globalAlpha = 1;
        shape([[foe - 72, top + 20], [foe - 40, top], [foe + 74, top], [foe + 46, top + 20]], c[4]);
        block(foe - 56, top + 36, c[4], 8, (ground - top) * 0.35);
        if (t < 0.7) spark(foe, ground, 6, c, 220, 300, 0.6);
      } else if (t >= 1.8 && t < 1.85) spark(foe, middle, 20, c, 260, 500, 0.7);
    } },
    "ice-age": { time: 2.2, hits: [1.1], draw() {
      const step = (foe - hero - 60) / 8, fade = limit((2.2 - t) * 4);
      for (let i = 0; i < 9; i++) {
        const start = 0.1 + i * 0.1, grown = limit((t - start) / 0.18) * fade, x = hero + 80 + i * step;
        if (!grown) continue;
        crystal(x, ground + 12, i > 6 ? 56 : 34, (60 + i * 13 + (i % 2) * 18) * grown, ((i % 3) - 1) * 16);
        if (t - start < 0.1) spark(x, ground, 5, COLORS.ice, 200, 400, 0.6);
      }
      if (t > 1) picture("ice-age", foe, ground + 36, 224, 224 * limit((t - 1) / 0.15), fade);
      if (during(0.2, 1.2)) shaking = 4;
      if (Math.random() < 0.6) spark(between(0, 1024), 200, 1, [COLORS.ice[4]], 40, 160, 1.6);
    } },

    "wind-blade": { time: 1, hits: [0.65], draw() {
      if (!during(0.1, 0.65)) return;
      const x = path(part(0.25, 0.65)) - 20;
      blade(x, middle, 44);
      spark(x, middle, 1, COLORS.wind, 60, 0, 0.4, Math.PI);
    } },
    "whirl": { time: 1.2, hits: [0.9], draw() {
      if (!during(0.1, 1)) return;
      const head = part(0.15, 0.9, 1.4), c = COLORS.wind;
      for (let line = 0; line < 3; line++) for (let k = 0; k < 26; k++) {
        const share = head - k * 0.012;
        if (share > 0) block(path(share), middle + Math.sin(share * 16 + line * 2.1) * (34 - k * 0.5), c[k < 6 ? 4 : k < 14 ? 3 : 2], k < 8 ? 8 : 4);
      }
    } },
    "three-blades": { time: 1.4, hits: [0.6, 0.85, 1.15], draw() {
      for (const [hit, height, radius] of [[0.6, -34, 36], [0.85, 26, 36], [1.15, -4, 50]]) {
        if (during(hit - 0.4, hit)) blade(path(part(hit - 0.4, hit)) - 20, middle + height, radius, radius > 40 ? 1.1 : 0.8);
      }
    } },
    "tornado": { time: 2.1, hits: [1.1, 1.4, 1.7], draw() {
      const fade = limit(t * 3) * limit((2.1 - t) * 4), x = path(limit((t - 0.1) / 1)) + Math.sin(t * 8) * 10, c = COLORS.wind;
      pen.save();
      pen.translate(snap(x), ground + 8);
      pen.scale(Math.floor(t * 10) % 2 ? 1 : -1, 1);
      pen.globalAlpha = fade;
      pen.drawImage(pictures.tornado, -112, -232, 224, 240);
      pen.restore();
      for (let j = 0; j < 14; j++) {
        const wide = (24 + j * 8) * Math.cos(t * 13 + j * 1.3);
        block(x + wide, ground - j * 15, c[4], 16, 4);
        block(x - wide, ground - j * 15 - 6, c[2], 12, 4);
      }
      spark(x + between(-60, 60), ground - between(0, 160), 2, [MOSS, c[2], c[4]], 200, -100, 0.6);
      shaking = 3;
    } },

    "rock-throw": { time: 1, hits: [0.7], draw() {
      if (!during(0.05, 0.7)) return;
      const share = part(0.3, 0.7, 1.3), x = path(share), y = middle - Math.sin(share * Math.PI) * 50;
      ball(x, y, 24, STONE);
      block(x - 12, y - 20, MOSS, 20, 8);
    } },
    "stone-shell": { time: 1.7, hits: [1.3], draw() {
      const open = 120 * (1 - limit((t - 0.1) / 0.5));
      for (let i = 0; i < 9; i++) {
        const turn = Math.PI + (i * Math.PI) / 8, x = hero + Math.cos(turn) * (76 + open), y = ground - 6 + Math.sin(turn) * (76 + open) * 1.25;
        ball(x, y, 20, STONE);
        if (i % 3 === 1) block(x - 10, y - 18, MOSS, 20, 8);
      }
      if (during(0.95, 1.3)) ball(path(part(0.95, 1.3)), middle, 18, STONE);
    } },
    "quake": { time: 1.7, hits: [0.9], draw() {
      const share = limit((t - 0.2) / 0.6), long = (foe + 60 - hero) * share;
      for (let x = 0; x < long; x += BLOCK) block(hero + 30 + x, ground + 14 + Math.sin(x * 0.09) * 8 + Math.sin(x * 0.31) * 5, OUTLINE, BLOCK, 12);
      for (let i = 0; i < 8; i++) {
        const jump = limit((t - 0.25 - i * 0.07) / 0.6);
        if (jump > 0 && jump < 1) ball(hero + 90 + i * 52, ground - Math.sin(jump * Math.PI) * (50 + i * 9), 12 + (i % 3) * 4, STONE);
      }
      if (during(0.2, 1.3)) { shaking = 7; spark(hero + 60 + between(0, (foe - hero) * share), ground + 8, 2, COLORS.earth, 160, 500, 0.6); }
    } },
    "landslide": { time: 2.2, hits: [1, 1.25, 1.5], draw() {
      picture("landslide", foe + 44, ground + 44, 256, 256 * limit((t - 0.1) / 0.4) * limit((2.2 - t) * 4));
      for (let i = 0; i < 7; i++) {
        const lands = 0.8 + i * 0.12, fall = limit((t - lands + 0.5) / 0.5), x = foe - 60 + i * 20;
        if (fall > 0 && fall < 1) ball(x, 180 + fall * fall * (ground - 200), 20 + (i % 3) * 8, STONE);
        else if (fall === 1 && t - lands < 0.05) spark(x, ground, 8, COLORS.earth, 220, 600, 0.6);
      }
      if (during(0.3, 1.6)) shaking = 6;
    } },
  };

  function flames() { spark(foe + between(-44, 44), ground - between(0, 90), 4, COLORS.fire, 90, -300, 0.7); }

  function drawSparks(seconds) {
    sparks = sparks.filter((s) => (s.life -= seconds) > 0);
    for (const s of sparks) {
      s.vy += s.gravity * seconds; s.x += s.vx * seconds; s.y += s.vy * seconds;
      block(s.x, s.y, s.color, s.size);
    }
  }

  /** Calls draw(seconds since the last picture) every picture until `time` has passed and the last spark is gone. */
  function run(time, draw) {
    return new Promise((done) => {
      let last = performance.now();
      t = 0; sparks = []; canvas.hidden = false;
      const next = () => {
        const now = performance.now(), seconds = Math.min(0.05, (now - last) / 1000);
        last = now; t += seconds;
        pen.setTransform(1, 0, 0, 1, 0, 0);
        pen.clearRect(0, 0, canvas.width, canvas.height);
        if (shaking) pen.translate(between(-shaking, shaking), between(-shaking, shaking));
        shaking = 0;
        if (t < time) draw(); else done();
        drawSparks(seconds);
        if (t < time || sparks.length) frame = requestAnimationFrame(next); else canvas.hidden = true;
      };
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(next);
    });
  }

  return {
    /** Plays a move; onHit(i) is called at every hit. Done when the move is over (the last sparks may still fall). */
    play(id, onHit) {
      const { time, hits, draw } = shows[id];
      let next = 0;
      return run(time, () => { draw(); while (next < hits.length && t >= hits[next]) onHit(next++); })
        .then(() => { while (next < hits.length) onHit(next++); });
    },
    /** Tiếng Vọng: two balls of two elements twist around each other, meet on the monster and burst. onHit() once. */
    echo(pair, onHit) {
      let hit = false;
      return run(1.8, () => {
        pair.forEach((element, i) => throwBall(element, 0.35, 1.2, 26, (share) => (i ? -1 : 1) * Math.sin(share * 3 * Math.PI) * 50));
        if (t >= 1.2 && !hit) {
          hit = true; onHit();
          for (const element of pair) spark(foe, middle, 40, COLORS[element], 320, 200, 0.9);
        }
        if (during(1.2, 1.6)) shaking = 6;
      }).then(() => { if (!hit) onHit(); });
    },
    /** Fire still burning on the monster. */
    burn: () => run(0.5, flames),
    stop() { cancelAnimationFrame(frame); canvas.hidden = true; },
  };
}
