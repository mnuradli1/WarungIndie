// Optional export. No packages or server required.
const fs = require("node:fs");
const path = require("node:path");
const read = (file) => fs.readFileSync(path.join(__dirname, file), "utf8");
const embed = (file) => fs.readFileSync(path.join(__dirname, file)).toString("base64");
const css = read("style.css").replace(/url\(["']?((?:vendor|assets)\/[^"')]+)["']?\)/g, (_, file) => {
  const type = file.endsWith(".woff2") ? "font/woff2" : "image/webp";
  return 'url("data:' + type + ";base64," + embed(file) + '")';
});
const notices = fs
  .readdirSync(path.join(__dirname, "vendor"))
  .filter((f) => f.endsWith("-LICENSE.txt"))
  .map((f) => f + "\n" + read("vendor/" + f))
  .join("\n\n");
// Validate shared declarations in our classic scripts before replacing the portable file.
const source = read("index.html");
const scripts = Array.from(source.matchAll(/<script src="([a-z]+\.js)"/g), (m) => read(m[1]));
new (require("node:vm").Script)(scripts.join("\n"));
const audioPack = require("./voice/build.cjs")();
const html = source
  .replace(/<link rel="stylesheet" href="style.css"\s*\/?>/, () => "<style>" + css + "</style>")
  .replace(
    /<script src="([^"]+)"><\/script>/g,
    (_, file) => "<script>" + read(file).replace(/<\/script/gi, "<\\/script") + "\n</script>",
  )
  .replace("{/*VOICE_PACK*/}", () => audioPack)
  .replace(
    "</body>",
    () =>
      '<template id="licenses">' +
      notices.replaceAll("&", "&amp;").replaceAll("<", "&lt;") +
      "</template></body>",
  );
fs.mkdirSync(path.join(__dirname, "portable"), { recursive: true });
fs.writeFileSync(path.join(__dirname, "portable/Jakarta-Berdarah.html"), html);
