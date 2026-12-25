// Offline import of previously approved English takes. No network or API keys.
const fs = require("node:fs"),
  path = require("node:path");
const script = require("./script.cjs").compile();
const { encode } = require("./codec.cjs");
const root = process.argv[2];
if (!root) throw Error("Usage: node voice/eleven.cjs <recording directory>");
const takes = { "film-08": 1, "radio-01": 1, "end-dual": 1 };
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), "utf8").replace(/^\uFEFF/, ""));
const bank = require("./build.cjs")(),
  cast = new Map(),
  jobs = [];
for (const [id, { role, text }] of Object.entries(script)) {
  if (role === "DIMAS") {
    delete bank[id];
    continue;
  }
  const { args } = read("en-" + id + ".request"),
    take = takes[id] || 0;
  const result = read("status-" + id + ".json").generations[take];
  if (
    args.model_id !== "eleven_v4" ||
    result.model_id !== args.model_id ||
    args.prompt.replace(/^\[[^\]]+\] /, "") !== text
  )
    throw Error("Recording mismatch " + id);
  if (!args.voice_id || (cast.has(role) && cast.get(role) !== args.voice_id))
    throw Error("Inconsistent actor " + role);
  cast.set(role, args.voice_id);
  jobs.push([id, path.join(root, "audio", id + "_" + take + ".mp3"), result.duration_secs]);
}
if (new Set(cast.values()).size !== cast.size) throw Error("Duplicate actor");
let seconds = 0;
for (const [id, file, duration] of jobs) {
  // Repair the indistinct D in "Dimas" with the same actor saying his name in ask1.
  const source =
    id === "film-08"
      ? require("node:child_process").execFileSync(
          "ffmpeg",
          [
            "-v",
            "error",
            "-i",
            file,
            "-i",
            path.join(root, "audio", "ask1_0.mp3"),
            "-filter_complex",
            "[0:a]atrim=end=0.76,asetpts=PTS-STARTPTS[a];[1:a]atrim=start=0.64:end=0.713,asetpts=PTS-STARTPTS[b];[0:a]atrim=start=0.909,asetpts=PTS-STARTPTS[c];[a][b]acrossfade=d=0.014[ab];[ab][c]acrossfade=d=0.017",
            "-f",
            "flac",
            "-",
          ],
          { windowsHide: true },
        )
      : fs.readFileSync(file);
  const clip = encode(source);
  if (!Number.isFinite(clip[1]) || Math.abs(clip[1] - duration) > 0.25)
    throw Error("Check duration " + id + " " + clip[1] + " " + duration);
  bank[id] = clip;
  seconds += clip[1];
}
console.log(
  jobs.length,
  "lines,",
  cast.size,
  "voices,",
  Math.round(seconds),
  "seconds,",
  Object.keys(bank).length,
  "total clips",
);
fs.writeFileSync(
  path.join(__dirname, "bank.js"),
  '"use strict";\nconst soundBank=' + JSON.stringify(bank) + ";\n",
);
