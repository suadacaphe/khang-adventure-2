// Development tool only (the game never runs it). Needs a Mac with Swift, and ffmpeg. Makes no noise itself.
//   node tools/voice.mjs        records every word of data/words.json that has no sound yet
//   node tools/voice.mjs all    records all of them again (after changing VOICE)
// The voice is a child calling out a magic spell: higher and smaller than the Mac's voice, pressed like a shout, with a short echo.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// rise = how far the pitch jumps up on the loudest syllable (the stress), push = how much louder that syllable gets,
// growl = how hard the voice is pressed. Too much of any of them makes the word hard to understand.
const VOICE = { id: "com.apple.voice.compact.en-US.Samantha", pitch: "1.5", rate: "0.36", smaller: 1.18, rise: 0.4, push: 1, growl: 3 };
const RATE = 44100;
const trim = "silenceremove=start_periods=1:start_threshold=-45dB"; // no waiting before the word
const clean = [trim, "areverse", trim, "areverse", `aresample=${RATE}`].join(",");
const shout = [
  "highpass=f=200", "equalizer=f=1300:t=q:w=1:g=4", "equalizer=f=3000:t=q:w=1:g=6", "acompressor=threshold=-24dB:ratio=6:attack=8:release=70:makeup=4",
  "apad=pad_dur=0.4", "aecho=0.9:0.6:90|180:0.25|0.12", "volume=7dB", "alimiter=limit=0.84:level=false",
].join(",");

/** Puts the shout in the word: where it is loudest, the pitch jumps up and the voice pushes. */
function stress(samples) {
  const window = Math.round(RATE * 0.03), level = [];
  for (let i = 0; i + window <= samples.length; i += window) {
    let sum = 0;
    for (let k = i; k < i + window; k++) sum += samples[k] ** 2;
    level.push(Math.sqrt(sum / window));
  }
  const smooth = level.map((_, i) => ((level[i - 1] ?? 0) + level[i] * 2 + (level[i + 1] ?? 0)) / 4);
  const loudest = Math.max(...smooth), peak = (smooth.indexOf(loudest) + 0.5) * window, reach = RATE * 0.16;
  const bump = (at) => Math.exp(-(((at - peak) / reach) ** 2));
  const out = [];
  for (let at = 0; at < samples.length - 1;) {
    const whole = Math.floor(at), part = at - whole, value = samples[whole] * (1 - part) + samples[whole + 1] * part;
    const drive = (VOICE.growl * (1 + VOICE.push * bump(at))) / loudest / 3;
    out.push(Math.tanh(value * drive) * (0.55 + 0.45 * bump(at)));
    at += VOICE.smaller * (1 + VOICE.rise * bump(at));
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
  const word = stress(new Float32Array(plain.buffer.slice(plain.byteOffset, plain.byteOffset + plain.length)));
  execFileSync("ffmpeg", ["-v", "error", "-y", ...floats, "-i", "-", "-af", shout, "-ar", String(RATE), "-c:a", "aac", "-b:a", "64k", join(folder, `${id}.m4a`)], { input: Buffer.from(word.buffer) });
}
rmSync(temp, { recursive: true });
console.log(wanted.length, "words recorded");
