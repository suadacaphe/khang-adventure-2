// Development tool only (the game never runs it). Needs ffmpeg.
//   node tools/art.mjs sheet <original.png> <out.png> <cell> <frames> [extra colours] [fill] [feet]
//     Cuts a drawing on a magenta background into a row of frames: same scale, feet on one line,
//     hard edges, colours from assets/palette.json plus up to [extra colours] new ones.
//     fill = how much of the cell the creature takes (1 = as big as fits, 0.75 = smaller).
//     feet = centre every frame on the feet, so a character does not slide when the pose changes.
//   node tools/art.mjs check <cell> <file.png>...
//     Size, hard transparency, number of colours, colours outside the palette, feet line.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const footMargin = (cell) => (cell >= 128 ? 8 : 6); // empty pixels under the feet: battle 8 (ART-CONTRACT.md E, F), map 6 as in hero.png
const SIDE_MARGIN = 4;

// PALETTE=<file> tries a palette that is not approved yet; "sheet" then adds its new colours to that file.
const trialPalette = process.env.PALETTE;
const palette = JSON.parse(readFileSync(trialPalette ?? new URL("../assets/palette.json", import.meta.url)))
  .map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));

function load(file) {
  const [width, height] = execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=width,height", "-of", "csv=p=0", file])
    .toString().trim().split(",").map(Number);
  const data = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-f", "rawvideo", "-pix_fmt", "rgba", "-"], { maxBuffer: 1 << 28 });
  return { width, height, data };
}

function save({ width, height, data }, file) {
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${width}x${height}`, "-i", "-", "-frames:v", "1", file], { input: data });
}

const distance = (a, b) => 2 * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 + 3 * (a[2] - b[2]) ** 2;
const nearest = (colour, list) => list.reduce((best, c) => (distance(c, colour) < distance(best, colour) ? c : best));
const isMagenta = (r, g, b) => Math.min(r, b) - g > 60 && Math.abs(r - b) < 90;
const hex = (c) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");

/** Box around everything solid between columns x0 and x1. */
function bounds(solid, width, height, x0, x1) {
  const box = { left: x1, right: -1, top: height, bottom: -1 };
  for (let y = 0; y < height; y++) for (let x = x0; x < x1; x++) if (solid[y * width + x]) {
    box.left = Math.min(box.left, x); box.right = Math.max(box.right, x);
    box.top = Math.min(box.top, y); box.bottom = Math.max(box.bottom, y);
  }
  return box;
}

/** The colours the palette misses most, found by k-means on badly matched pixels. */
function findExtraColours(pixels, count) {
  const far = pixels.filter((p) => distance(p, nearest(p, palette)) > 2500);
  if (!count || far.length < 30) return [];
  let centres = [far[0]];
  while (centres.length < count) {
    centres.push(far.reduce((best, p) => {
      const d = distance(p, nearest(p, centres));
      return d > best.d ? { d, p } : best;
    }, { d: -1 }).p);
  }
  for (let round = 0; round < 12; round++) {
    const sums = centres.map(() => [0, 0, 0, 0]);
    for (const p of far) {
      const s = sums[centres.indexOf(nearest(p, centres))];
      s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++;
    }
    centres = centres.map((c, i) => (sums[i][3] ? sums[i].slice(0, 3).map((v) => Math.round(v / sums[i][3])) : c));
  }
  return centres;
}

function makeSheet(input, output, cell, frames, extraCount, fill, onFeet) {
  const { width, height, data } = load(input);
  const solid = new Uint8Array(width * height);
  for (let i = 0; i < solid.length; i++) {
    solid[i] = data[i * 4 + 3] > 127 && !isMagenta(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) ? 1 : 0;
  }
  const part = width / frames;
  const boxes = Array.from({ length: frames }, (_, i) => bounds(solid, width, height, Math.floor(i * part), Math.floor((i + 1) * part)));
  const foot = footMargin(cell);
  const centres = boxes.map((b, i) => {
    const sole = Math.round((b.bottom - b.top) * 0.05);
    const base = onFeet ? bounds(solid.subarray((b.bottom - sole) * width), width, sole, Math.floor(i * part), Math.floor((i + 1) * part)) : b;
    return (base.left + base.right + 1) / 2;
  });
  const widest = 2 * Math.max(...boxes.map((b, i) => Math.max(b.right + 1 - centres[i], centres[i] - b.left)));
  const ground = Math.max(...boxes.map((b) => b.bottom));
  const tallest = ground - Math.min(...boxes.map((b) => b.top)) + 1;
  const scale = Math.max(widest / (cell - 2 * SIDE_MARGIN), tallest / (cell - foot - SIDE_MARGIN)) / fill;

  const out = { width: cell * frames, height: cell, data: Buffer.alloc(cell * frames * cell * 4) };
  const pixels = [];
  boxes.forEach((box, f) => {
    const centre = centres[f];
    for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) {
      const x0 = centre + (x - cell / 2) * scale, y0 = ground + 1 + (y - (cell - foot + 1)) * scale;
      let all = 0, n = 0; const sum = [0, 0, 0];
      for (let sy = Math.floor(y0); sy < y0 + scale; sy++) for (let sx = Math.floor(x0); sx < x0 + scale; sx++) {
        all++;
        if (sx < f * part || sx >= (f + 1) * part || sy < 0 || sy >= height || !solid[sy * width + sx]) continue;
        const i = (sy * width + sx) * 4;
        n++; sum[0] += data[i]; sum[1] += data[i + 1]; sum[2] += data[i + 2];
      }
      if (n * 2 >= all && n) pixels.push({ at: (y * out.width + f * cell + x) * 4, colour: sum.map((v) => v / n) });
    }
  });
  const extra = findExtraColours(pixels.map((p) => p.colour), extraCount);
  const colours = [...palette, ...extra];
  for (const { at, colour } of pixels) out.data.set([...nearest(colour, colours), 255], at);
  save(out, output);
  if (trialPalette) writeFileSync(trialPalette, JSON.stringify(colours.map(hex).sort(), null, 2) + "\n");
  console.log(output, `${out.width}x${out.height}`, "new colours:", extra.map(hex).join(" ") || "none");
}

function check(cell, files) {
  const known = new Set(palette.map(hex));
  for (const file of files) {
    const { width, height, data } = load(file);
    const colours = new Set(); let soft = 0;
    const solid = new Uint8Array(width * height);
    for (let i = 0; i < solid.length; i++) {
      const a = data[i * 4 + 3];
      if (a && a < 255) soft++;
      if (a) { solid[i] = 1; colours.add(hex([...data.subarray(i * 4, i * 4 + 3)])); }
    }
    const feet = Array.from({ length: width / cell }, (_, i) => bounds(solid, width, height, i * cell, (i + 1) * cell).bottom);
    console.log(`${file}: ${width}x${height}${width % cell || height % cell ? " BAD SIZE" : ""}, ${colours.size} colours, ${[...colours].filter((c) => !known.has(c)).length} outside palette, ${soft} soft pixels, feet at ${feet}`);
  }
}

const [command, ...args] = process.argv.slice(2);
if (command === "sheet") makeSheet(args[0], args[1], Number(args[2]), Number(args[3]), Number(args[4] ?? 0), Number(args[5] ?? 1), args[6] === "feet");
else if (command === "check") check(Number(args[0]), args.slice(1));
else console.log("node tools/art.mjs sheet|check ... (see the top of this file)");
