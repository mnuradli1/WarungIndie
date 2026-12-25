const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path"),
  crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const dir = path.join(
  process.env.LOCALAPPDATA || path.join(os.homedir(), ".local", "share"),
  "SenjuStudio",
  "JakartaBerdarah",
  "Voice63",
);
const hash = (data) => crypto.createHash("sha256").update(data).digest("hex");
function readAudio(mp3) {
  const pcm = execFileSync(
    "ffmpeg",
    ["-v", "error", "-xerror", "-i", "pipe:0", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
    { input: mp3, windowsHide: true, maxBuffer: 8 * 1024 * 1024 },
  );
  let peak = 0;
  for (let i = 0; i < pcm.length; i += 2) peak = Math.max(peak, Math.abs(pcm.readInt16LE(i)));
  if (peak < 100 || pcm.length < 6400) throw Error("Silent or incomplete recording");
  return pcm.length / 32000;
}
function encode(input, compact = false) {
  const key = hash(input) + (compact ? "-24" : "-40") + ".mp3";
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, key);
  if (!fs.existsSync(file)) {
    const tmp = file + "." + process.pid + ".mp3";
    const filter = compact ? [] : ["-af", "highpass=f=65,loudnorm=I=-17:TP=-2:LRA=9"];
    execFileSync(
      "ffmpeg",
      [
        "-v",
        "error",
        "-xerror",
        "-y",
        "-i",
        "pipe:0",
        "-map_metadata",
        "-1",
        "-ac",
        "1",
        ...filter,
        "-ar",
        compact ? "16000" : "22050",
        "-c:a",
        "libmp3lame",
        "-b:a",
        compact ? "24k" : "40k",
        tmp,
      ],
      { input, windowsHide: true },
    );
    const seconds = readAudio(fs.readFileSync(tmp));
    fs.writeFileSync(file + ".seconds", String(seconds));
    fs.renameSync(tmp, file);
  }
  return [fs.readFileSync(file, "base64"), Number(fs.readFileSync(file + ".seconds", "utf8"))];
}
module.exports = { encode, dir, hash, readAudio };
