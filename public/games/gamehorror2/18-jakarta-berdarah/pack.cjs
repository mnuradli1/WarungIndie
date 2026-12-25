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
// The portal serves these files individually. Invalidate only changed assets.
const crypto = require("node:crypto");
const template = read("index.html");
const source = template.replace(/((?:href|src)="[^"?]+\.(?:css|js))\?v=[\da-f]+"/gi, '$1"');
const versioned = source.replace(/((?:href|src)=")([^"?]+\.(?:js|css))"/g, (_, prefix, file) => {
  const hash = crypto.createHash("sha256").update(fs.readFileSync(path.join(__dirname, file))).digest("hex");
  return prefix + file + "?v=" + hash.slice(0, 12) + '"';
});
if (template !== versioned) fs.writeFileSync(path.join(__dirname, "index.html"), versioned);
const scripts = Array.from(source.matchAll(/<script src="([a-z]+\.js)"/g), (m) => read(m[1]));
new (require("node:vm").Script)(scripts.join("\n"));
const clips = require("./voice/build.cjs")();
const { compile, bark } = require("./voice/script.cjs");
const { encode } = require("./voice/codec.cjs");
const speech = compile();
function pack(small) {
  const bank = small ? {} : clips;
  if (small) {
    // One embedded source per cue. Omit optional barks and background samples.
    for (const id of Object.keys(speech)) {
      if (!clips[id] || bark[id]) continue;
      bank[id] = encode(Buffer.from(clips[id][0], "base64"), true);
      if (Math.abs(bank[id][1] - clips[id][1]) > 0.18) throw Error("Duration drift: " + id);
    }
  }
  const audioPack = JSON.stringify(bank);
  const html = source
    .replace(/<link rel="stylesheet" href="style.css"\s*\/?>/, () => "<style>" + css + "</style>")
    .replace(
      /<script src="([^"]+)"><\/script>/g,
      (_, file) =>
        "<script>" +
        (file === "voice/bank.js" ? "const soundBank=" + audioPack + ";" : read(file)).replace(
          /<\/script/gi,
          "<\\/script",
        ) +
        "\n</script>",
    )
    .replace(
      "</body>",
      () =>
        '<template id="licenses">' +
        notices.replaceAll("&", "&amp;").replaceAll("<", "&lt;") +
        "</template></body>",
    );
  fs.mkdirSync(path.join(__dirname, "portable"), { recursive: true });
  const name = small ? "Jakarta-Berdarah-Ringan.html" : "Jakarta-Berdarah.html";
  const output = small ? html.replace(/V\.\d+\.\d+\.\d+/, "$& · LITE") : html;
  fs.writeFileSync(path.join(__dirname, "portable", name), output);
  console.log(name, Buffer.byteLength(output));
}
pack(false);
pack(true);
