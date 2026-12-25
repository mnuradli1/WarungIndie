// Optional offline export. The game itself does not need Node.
const fs = require("node:fs"),
  path = require("node:path");
const read = (name) => fs.readFileSync(path.join(__dirname, name), "utf8");
const audio = {};
for (const file of fs
  .readdirSync(__dirname)
  .filter((f) => f.endsWith(".mp3"))) {
  audio[file.slice(0, -4)] =
    "data:audio/mpeg;base64," +
    fs.readFileSync(path.join(__dirname, file)).toString("base64");
}
// Inline these effects for decodeAudioData even on file:// without fetch.
const spatial = {};
for (const n of ["mist", "sump", "rattle", "stalk", "sniff", "hoof", "snap"]) {
  spatial[n] = audio[n].split(",")[1];
  delete audio[n];
}
fs.writeFileSync(
  path.join(__dirname, "spatial-bank.js"),
  "Object.assign(recordings," + JSON.stringify(spatial) + ");",
);
// Optional release compression. Keep classic script globals intact.
const minifier = process.argv.includes("--compact") ? require("esbuild") : null;
const html = read("index.html")
  .replace(/<link rel="manifest"[^>]*>/, "")
  .replace(
    /<link rel="stylesheet" href="style.css"\s*\/>/,
    () => "<style>" + read("style.css") + "</style>",
  )
  .replace(/<link rel="stylesheet" href="admission.css"\s*\/>/, () => "<style>" + read("admission.css") + "</style>")
  .replace(/<script src="([^"]+)"><\/script>/g, (_, name) => {
    const data =
      name === "three.min.js"
        ? "<!-- " +
          read("THREE-LICENSE.txt") +
          " -->\n<script>const packedSound=" +
          JSON.stringify(audio) +
          ";</script>\n"
        : "";
    let code = read(name).replaceAll('new Audio(n + ".mp3")', "new Audio(packedSound[n])");
    if (
      minifier &&
      ![
        "three.min.js",
        "recordings.js",
        "spatial-bank.js",
        "voices.js",
      ].includes(name)
    ) {
      code = minifier.transformSync(code, {
        minify: true,
        charset: "utf8",
        legalComments: "inline",
      }).code;
    }
    const source = code
      .replace(/<\/script/gi, "<\\/script");
    return data + "<script>\n" + source + "\n</script>";
  });
const out = path.join(__dirname, "portable");
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "Kalang.html"), html);
