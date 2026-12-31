// How the moves look: drawn on a canvas of their own, exactly over the game picture (1024 x 768), in blocks of 4 pixels.
// The effects are pixelfx (js/pixelfx, MIT, kept as it came); which ones, where and when is in data/spells.json.
// Only pictures here: what a move does is in data/config.json ("moves") and battle.js.
import { clearFrame, composite, createFrame, createFx } from "./pixelfx/core/index.js";

const BLOCK = 4, WIDTH = 256, HEIGHT = 192; // the picture in blocks
const LONGEST_STEP = 0.05;

const limit = (v) => Math.max(0, Math.min(1, v));
const between = (a, b) => a + (b - a) * Math.random();

let looks = null;
const effects = {}, pictures = {};

/** Once, when the game starts. An effect that cannot be read is left out: the battle itself does not need it. */
export async function loadSpells(data) {
  looks = data;
  const shows = [...Object.values(data.moves), ...Object.values(data.echoes), data.burn];
  const parts = [...shows.flatMap((show) => show.parts), ...Object.values(data.throws).flatMap((thrown) => [thrown, thrown.hit ?? {}])];
  for (const { picture } of parts) if (picture) { pictures[picture] = new Image(); pictures[picture].src = `assets/icons/moves/${picture}.png`; }
  await Promise.all([...new Set(parts.map((part) => part.fx).filter(Boolean))].map(async (id) => {
    try { effects[id] = await import(`./pixelfx/fx/${id}.js`); } catch (problem) { console.warn("effect left out:", id, problem); }
  }));
}

/** "@water" -> the colours of that ramp. */
const colored = (options = {}) => Object.fromEntries(Object.entries(options).map(([key, value]) => [key, typeof value === "string" && value.startsWith("@") ? looks.ramps[value.slice(1)] : value]));

/** hero, foe = where they stand (x); ground = where their feet are (y); all in pixels. */
export function createSpellShow({ canvas, hero, foe, ground }) {
  const pen = canvas.getContext("2d");
  pen.imageSmoothingEnabled = false;
  const feet = { hero: hero / BLOCK, foe: foe / BLOCK, middle: WIDTH / 2 };
  const layers = []; // one small picture for each part, used again and again
  let frame = 0;

  function layer(i) {
    if (!layers[i]) {
      const small = Object.assign(document.createElement("canvas"), { width: WIDTH, height: HEIGHT });
      layers[i] = { small, blocks: createFrame(WIDTH, HEIGHT), pixels: new ImageData(WIDTH, HEIGHT), pen: small.getContext("2d") };
    }
    return layers[i];
  }

  const place = ([who, x, y]) => [feet[who] + x, ground / BLOCK + y];

  /** One part of a show, ready to be drawn at any time t. */
  function prepare(part) {
    const [fadeIn = 0, fadeOut = 0] = part.fade ?? [], from = place(part.from), to = part.to ? place(part.to) : from;
    const length = part.move ?? part.end - part.start;
    const live = part.fx && effects[part.fx] ? createFx(effects[part.fx], colored(part.with)) : null;
    if (live && part.skip) live.update(part.skip);
    return {
      last: part.end + fadeOut,
      draw(t, seconds, i) {
        const age = t - part.start;
        if (age < 0 || t >= part.end + fadeOut) return;
        const share = limit(age / length) ** (part.ease ?? 1.5);
        const x = from[0] + (to[0] - from[0]) * share, y = from[1] + (to[1] - from[1]) * share - Math.sin(share * Math.PI) * (part.arc ?? 0);
        pen.globalAlpha = (part.alpha ?? 1) * (fadeIn ? limit(age / fadeIn) : 1) * (fadeOut ? limit((part.end + fadeOut - t) / fadeOut) : 1);
        if (part.picture) {
          const [small, big, time] = part.size, size = Math.round(small + (big - small) * limit(age / time)) * BLOCK;
          pen.drawImage(pictures[part.picture], Math.round(x) * BLOCK - size / 2, Math.round(y) * BLOCK - size / 2, size, size);
        } else if (live) {
          const { small, blocks, pixels, pen: smallPen } = layer(i);
          Object.assign(live.options, { x: Math.round(x), y: Math.round(y), flip: !!part.flip });
          if (part.grow) { const [option, least, most, time] = part.grow; live.options[option] = least + (most - least) * limit(age / time); }
          const pace = part.slow && age < part.slow[0] ? part.slow[1] : part.speed ?? 1;
          live.update(seconds * pace);
          live.draw(clearFrame(blocks));
          composite(blocks, pixels.data, null);
          smallPen.putImageData(pixels, 0, 0);
          pen.drawImage(small, 0, 0, canvas.width, canvas.height);
        }
        pen.globalAlpha = 1;
      },
    };
  }

  /** Plays a show; onHit(i) at every hit. Done when its time is over (the last smoke may still hang in the air). */
  function run({ time, hits, parts, shake = [] }, onHit) {
    cancelAnimationFrame(frame);
    const ready = parts.map(prepare), end = Math.max(time, ...ready.map((part) => part.last));
    let t = 0, next = 0, last = performance.now();
    canvas.hidden = false;
    return new Promise((done) => {
      const draw = () => {
        const now = performance.now(), seconds = Math.min(LONGEST_STEP, (now - last) / 1000);
        last = now; t += seconds;
        pen.setTransform(1, 0, 0, 1, 0, 0);
        pen.clearRect(0, 0, canvas.width, canvas.height);
        const strong = Math.max(0, ...shake.filter(([from, to]) => t >= from && t < to).map(([, , pixels]) => pixels));
        if (strong) pen.translate(between(-strong, strong), between(-strong, strong));
        ready.forEach((part, i) => part.draw(t, seconds, i));
        while (next < hits.length && t >= hits[next]) onHit(next++);
        if (t >= time) done();
        if (t < end) frame = requestAnimationFrame(draw); else canvas.hidden = true;
      };
      frame = requestAnimationFrame(draw);
    });
  }

  return {
    /** Plays a move; onHit(i) is called at every hit. */
    play: (id, onHit) => run(looks.moves[id], onHit),
    /** Tiếng Vọng: each pair of elements has its own show. onHit() once. */
    echo: (id, onHit) => run(looks.echoes[id], onHit),
    /** Fire still burning on the monster. */
    burn: () => run(looks.burn, () => {}),
    /** One thing thrown from [x, y] to [x, y] (pixels) in so many seconds: a friend's attack, or a spell that misses (lands = false). */
    throw(element, from, to, seconds, lands) {
      const { fx, carries, after = 0, hit, with: options } = looks.throws[element];
      // A rock flies by itself (carries = where it starts and lands in its own picture); the others are carried.
      const spot = ([x, y], i) => ["middle", x / BLOCK - feet.middle - (carries?.[i] ?? 0), carries ? 0 : (y - ground) / BLOCK];
      const part = { fx, start: 0, end: seconds + after, move: seconds, ease: carries ? 1 : 2, from: spot(from, 0), to: spot(to, 1), fade: [0.08, after ? 0.2 : 0.05], with: options };
      const parts = lands && hit ? [part, { ...hit, start: seconds - 0.03, end: seconds + hit.seconds }] : [part];
      return run({ time: seconds, hits: [], parts }, () => {});
    },
    stop() { cancelAnimationFrame(frame); canvas.hidden = true; },
  };
}
