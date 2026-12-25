// The English script is the master for subtitles and the offline recording import.
const fs = require("node:fs");
const path = require("node:path");
const script = require("./script.json");
const bark = Object.fromEntries(
  "low empty chase breath lamp clear lost evac arrive wave rear surge final"
    .split(" ")
    .map((id) => [id, script[id]?.text]),
);
function compile() {
  const code = fs.readFileSync(path.join(__dirname, "../dialogue.js"), "utf8");
  const keys = JSON.parse(code.match(/const voiceKeys\s*=\s*(\{[\s\S]*?\});/)[1].replace(/,\s*}/, "}"));
  for (const [id, row] of Object.entries(script))
    if (!row.role || !row.text?.trim()) throw Error("Missing line " + id);
  for (const [words, id] of Object.entries(keys)) {
    if (script[id]?.text !== words && !(id === "echo" && words === "“Raka, wait here…” [repeated]"))
      throw Error("Subtitle mismatch " + id);
  }
  for (const { id, words } of Object.values(require("./build.cjs").cues())) {
    if (keys[words] !== id || script[id]?.text !== words) throw Error("Missing cue " + id);
  }
  if (Object.values(bark).some((x) => !x)) throw Error("Missing combat line");
  return script;
}
module.exports = { compile, bark };
if (require.main === module) console.log(Object.keys(compile()).length, "English lines verified");
