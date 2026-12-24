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
const html = read("index.html")
  .replace(
    /<link rel="stylesheet" href="style.css"\s*\/>/,
    () => "<style>" + read("style.css") + "</style>",
  )
  .replace(/<script src="([^"]+)"><\/script>/g, (_, name) => {
    const data =
      name === "three.min.js"
        ? "<!-- " +
          read("THREE-LICENSE.txt") +
          " -->\n<script>const packedSound=" +
          JSON.stringify(audio) +
          ";</script>\n"
        : "";
    const source = read(name)
      .replaceAll('new Audio(n + ".mp3")', "new Audio(packedSound[n])")
      .replace(/<\/script/gi, "<\\/script");
    return data + "<script>\n" + source + "\n</script>";
  });
const out = path.join(__dirname, "portable");
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "Kalang.html"), html);
