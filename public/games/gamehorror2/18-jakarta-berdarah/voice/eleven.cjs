// Offline import of previously approved English takes. No network or API keys.
const fs = require("node:fs"),
  path = require("node:path");
const script = require("./script.cjs").compile();
const { encode } = require("./codec.cjs");
const root = process.argv[2];
if (!root) throw Error("Usage: node voice/eleven.cjs <recording directory>");
const takes = { "film-08": 1, "radio-01": 1 };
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
  const clip = encode(fs.readFileSync(file));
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
