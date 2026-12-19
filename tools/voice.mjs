// Development tool only (the game never runs it). Needs a Mac with Swift, and ffmpeg. Makes no noise itself.
//   node tools/voice.mjs        records every word of data/words.json that has no sound yet
//   node tools/voice.mjs all    records all of them again (after changing VOICE)
// The voice is a child calling a kind spell: a little higher and smaller than the Mac's voice, slow, with a soft start and a short echo.
// Not sharp and not sudden: a louder, pressed version startled (2026-12-17).
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// rate = speed of speaking (0.5 = normal), smaller = how much smaller (younger) the speaker sounds,
// hold = how much longer the stressed syllable is held, like someone casting a spell (0.5 = half as long again),
// rise = how far the pitch goes up on the loudest syllable (the stress), push = how much louder that syllable gets.
const VOICE = { id: "com.apple.voice.premium.en-US.Ava", pitch: "1.4", rate: "0.2", smaller: 1.22, hold: 1.4, rise: 0.28, push: 0.9 };
// Where the stressed syllable is, as a part of the whole word (0 = start, 1 = end). Most words: the first half.
// Check this list when a new word has its stress somewhere else.
const FIRST_HALF = [0, 0.5];
const STRESS = {
  mistake: [0.35, 1], invite: [0.35, 1], decide: [0.35, 1], arrive: [0.3, 1], repeat: [0.35, 1], advice: [0.3, 1], improve: [0.3, 1],
  explain: [0.35, 1], prepare: [0.35, 1], collect: [0.3, 1], polite: [0.35, 1], refuse: [0.3, 1],
  excited: [0.3, 0.75], expensive: [0.3, 0.7], competition: [0.4, 0.8], experience: [0.25, 0.6], environment: [0.2, 0.55],
  butterfly: [0, 0.38], dangerous: [0, 0.4], comfortable: [0, 0.38], medicine: [0, 0.4], uniform: [0, 0.4], timetable: [0, 0.4], accident: [0, 0.4],
  "put-on": [0.4, 1], "hurry-up": [0.5, 1], "give-up": [0.4, 1], "find-out": [0.45, 1], "take-off": [0.45, 1], "look-after": [0.3, 0.75],
  tomorrow: [0.3, 0.75], forget: [0.35, 1], remember: [0.2, 0.6], delicious: [0.25, 0.65], museum: [0.3, 0.7], engineer: [0.6, 1],
  umbrella: [0.25, 0.65], computer: [0.3, 0.7], surprised: [0.35, 1], afternoon: [0.6, 1], eraser: [0.3, 0.7], exam: [0.35, 1],
  "police-officer": [0.1, 0.45], "turn-on": [0.4, 1], "turn-off": [0.45, 1], "wake-up": [0.45, 1], "get-dressed": [0.35, 1],
  "go-to-bed": [0.6, 1], "have-a-shower": [0.4, 0.8], "take-a-photo": [0.45, 0.8], "get-lost": [0.4, 1],
  "be-good-at": [0.2, 0.7], "be-interested-in": [0.1, 0.42], "be-afraid-of": [0.3, 0.75], "run-out-of": [0.25, 0.7], "pay-attention": [0.4, 0.8],
};
const RATE = 44100, LOUDNESS = -20, HIGHEST = -3; // dB: every word equally loud, with room to spare
const trim = "silenceremove=start_periods=1:start_threshold=-45dB"; // no waiting before the word
const clean = [trim, "areverse", trim, "areverse", `aresample=${RATE}`].join(",");
const soften = [
  "highpass=f=120", "equalizer=f=250:t=q:w=1:g=2", "equalizer=f=3500:t=q:w=1.2:g=-3", "treble=g=-3:f=6000", "lowpass=f=9000",
  "acompressor=threshold=-20dB:ratio=2.5:attack=15:release=120", "afade=t=in:d=0.025",
  "apad=pad_dur=0.55", "aecho=0.95:0.5:110|230|360:0.18|0.10|0.05", "volume=VOLUMEdB",
].join(",");

/** The loudest place inside the stressed part of the word, and a soft hill around it. */
function findStress(samples, [from, to]) {
  const window = Math.round(RATE * 0.03), level = [];
  for (let i = 0; i + window <= samples.length; i += window) {
    let sum = 0;
    for (let k = i; k < i + window; k++) sum += samples[k] ** 2;
    level.push(Math.sqrt(sum / window));
  }
  const smooth = level.map((_, i) => ((level[i - 1] ?? 0) + level[i] * 2 + (level[i + 1] ?? 0)) / 4);
  const part = smooth.map((v, i) => ((i + 0.5) / smooth.length >= from && (i + 0.5) / smooth.length <= to ? v : 0));
  const peak = (part.indexOf(Math.max(...part)) + 0.5) * window;
  return { hill: (at, width) => Math.exp(-(((at - peak) / (RATE * width)) ** 2)) };
}

/** Holds the stressed syllable longer at the same pitch: overlapping pieces, each moved a little to fit the one before. */
function hold(samples, { hill }) {
  const size = Math.round(RATE * 0.04), hop = size / 2, search = Math.round(RATE * 0.009);
  const out = new Float32Array(Math.ceil(samples.length * (1 + VOICE.hold)) + size * 2);
  let end = 0, natural = 0, top = { at: 0, to: 0 };
  for (let at = 0, to = 0; at + size + search < samples.length; to += hop) {
    let best = Math.round(at), score = -Infinity;
    if (to) for (let shift = -search; shift <= search; shift += 2) {
      const from = Math.round(at) + shift;
      if (from < 0) continue;
      let sum = 0, power = 1e-9;
      for (let i = 0; i < hop; i += 3) { sum += samples[from + i] * (samples[natural + i] ?? 0); power += samples[from + i] ** 2; }
      if (sum / Math.sqrt(power) > score) { score = sum / Math.sqrt(power); best = from; }
    }
    for (let i = 0; i < size; i++) out[to + i] += samples[best + i] * (to === 0 && i < hop ? 1 : 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / size));
    natural = best + hop; end = to + size;
    if (hill(at, 0.11) > hill(top.at, 0.11)) top = { at, to };
    at += hop / (1 + VOICE.hold * hill(at, 0.11));
  }
  const middle = top.to; // where the stressed syllable is now
  return { samples: out.subarray(0, end), hill: (at, width) => Math.exp(-(((at - middle) / (RATE * width)) ** 2)) };
}

/** Puts the stress in the word: on the held syllable the pitch goes up and the voice grows. */
function stress({ samples, hill }) {
  const loudest = samples.reduce((most, v) => Math.max(most, Math.abs(v)), 0), out = [];
  for (let at = 0; at < samples.length - 1;) {
    const whole = Math.floor(at), part = at - whole, value = samples[whole] * (1 - part) + samples[whole + 1] * part, height = hill(at, 0.17);
    out.push((value / loudest) * 0.5 * (1 + VOICE.push * height));
    at += VOICE.smaller * (1 + VOICE.rise * height);
  }
  return Float32Array.from(out);
}

const here = (path) => new URL(path, import.meta.url).pathname;
const folder = here("../assets/audio/words/");
mkdirSync(folder, { recursive: true });
const temp = mkdtempSync(join(tmpdir(), "voice-"));
const { words } = JSON.parse(readFileSync(here("../data/words.json")));
const wanted = words.filter(({ id }) => process.argv[2] === "all" || !existsSync(join(folder, `${id}.m4a`)));
const raw = (id) => join(temp, `${id}.caf`);
if (wanted.length) execFileSync("swift", [here("speak.swift"), VOICE.id, VOICE.pitch, VOICE.rate], { input: wanted.map(({ id, en }) => `${raw(id)}\t${en}!\n`).join("") });
const floats = ["-f", "f32le", "-ar", String(RATE), "-ac", "1"];
for (const { id } of wanted) {
  const plain = execFileSync("ffmpeg", ["-v", "error", "-i", raw(id), "-af", clean, ...floats, "-"], { maxBuffer: 1 << 26 });
  const samples = new Float32Array(plain.buffer.slice(plain.byteOffset, plain.byteOffset + plain.length));
  const word = stress(hold(samples, findStress(samples, STRESS[id] ?? FIRST_HALF)));
  const input = Buffer.from(word.buffer), chain = (volume) => soften.replace("VOLUME", volume);
  const report = spawnSync("ffmpeg", ["-hide_banner", ...floats, "-i", "-", "-af", `${chain(0)},volumedetect`, "-f", "null", "-"], { input }).stderr.toString();
  const measured = (name) => Number(report.match(new RegExp(`${name}_volume: (-?[\\d.]+)`))[1]);
  const gain = Math.min(LOUDNESS - measured("mean"), HIGHEST - measured("max"));
  execFileSync("ffmpeg", ["-v", "error", "-y", ...floats, "-i", "-", "-af", chain(gain), "-ar", String(RATE), "-c:a", "aac", "-b:a", "64k", join(folder, `${id}.m4a`)], { input });
}
rmSync(temp, { recursive: true });
console.log(wanted.length, "words recorded");
