import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const BRIDGE_CSS_TAG = '<link rel="stylesheet" href="../../warungindie-embed.css" />';
const BRIDGE_JS_TAG = '<script defer src="../../warungindie-bridge.js"></script>';

const LANGSIR_INDEX_HTML = `<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Langsir</title>
<style>
*{box-sizing:border-box;margin:0}[hidden]{display:none!important}html,body{height:100%;background:#0a0b09;color:#d6d4c4;overflow:hidden;font-family:"Segoe UI",Candara,Verdana,sans-serif}
#cv{position:fixed;inset:0;width:100%;height:100%;image-rendering:pixelated;background:#000}
.lay{position:fixed;inset:0;display:none}.on{display:flex!important}
#hud{pointer-events:none}#hud.on{display:block!important}
#dot{position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px;background:#e8c78a;opacity:.6;border-radius:50%}
#pr{position:absolute;left:0;right:0;top:57%;text-align:center;font-size:18px;text-shadow:0 1px 4px #000,0 0 8px #000}#pr b{border:1px solid #d6d4c4aa;padding:0 7px;margin-right:8px;font-weight:400}
#bar{position:absolute;left:50%;top:63%;width:170px;height:5px;margin-left:-85px;background:#0009;display:none}#bar i{display:block;height:100%;width:0;background:#e8a956}
#cap,#snd{position:absolute;left:12%;right:12%;text-align:center;text-shadow:0 0 6px #000,0 1px 3px #000,0 0 14px #000;transition:opacity .3s;opacity:0}
#cap{bottom:15%;font-size:20px;line-height:1.45}#snd{bottom:8%;font-size:16px;font-style:italic;color:#b8c49f}
#info{position:absolute;left:22px;top:16px;font-size:16px;line-height:1.5;white-space:pre-line;opacity:.85;text-shadow:0 1px 3px #000;font-variant-numeric:tabular-nums}
#card{background:#040504;align-items:center;justify-content:center;flex-direction:column;text-align:center;padding:24px}
#card h2{font:700 clamp(32px,6.4vw,62px)/1.15 "Trebuchet MS",Georgia,serif;color:#e8c78a;letter-spacing:.04em}#card p{margin-top:20px;max-width:640px;font-size:19px;line-height:1.65;color:#b8b9aa;white-space:pre-line}
#menu,#pause{align-items:flex-end;padding:5vh 6vw;background:linear-gradient(0deg,#090a08f4 0 32%,#090a0800 90%);overflow:auto}
.box{max-width:580px;width:100%;max-height:100%}h1{font:700 clamp(44px,8vw,86px)/1.0 "Trebuchet MS",Verdana,sans-serif;letter-spacing:.08em;margin-bottom:14px;color:#e8c78a;text-transform:uppercase}
.box p{line-height:1.55;font-size:16px;color:#b8b9aa;margin-bottom:13px}
button{display:inline-block;font:inherit;font-size:17px;color:#e9e7d9;background:#262922;border:0;padding:11px 18px;margin:4px 6px 4px 0;cursor:pointer}button:hover,button:focus-visible{background:#e8c78a;color:#0a0b09;outline:none}
label{display:flex;justify-content:space-between;align-items:center;gap:16px;font-size:16px;padding:5px 0;max-width:440px}label input[type=range]{width:180px;accent-color:#e8a956}select{font:inherit;background:#161813;color:#e9e7d9;border:1px solid #484d3f;padding:5px 8px;width:210px}input[type=checkbox]{width:19px;height:19px;accent-color:#e8a956}
.warn{font-size:14px!important;margin-top:12px}kbd{font:inherit;border:1px solid #596050;padding:0 6px;color:#e9e7d9}.keys{display:grid;grid-template-columns:auto 1fr;gap:6px 16px;font-size:15px;margin:6px 0 14px;color:#b8b9aa}
#read{align-items:center;justify-content:center;background:#000a;padding:14px}#paper{width:min(860px,96vw);max-height:94vh;overflow:auto;background:#cabf9c;color:#2a2015;padding:22px 28px;box-shadow:0 14px 60px #000;font:15.5px/1.55 "Segoe Print","Bradley Hand",Georgia,serif}
#paper h3{font-size:22px;font-weight:700;margin-bottom:8px}#two{display:flex;gap:24px;flex-wrap:wrap}#two>div{flex:1 1 360px}#two ol{padding-left:22px;margin-bottom:10px}#two li{margin-bottom:5px}#map{width:250px;height:380px;flex:none;border:1px solid #8a7a5c}#paper small{display:block;margin-top:12px}
</style>
  ${BRIDGE_CSS_TAG}
</head><body>
<canvas id="cv" aria-label="Tampilan permainan"></canvas>
<div id="hud" class="lay"><div id="dot"></div><div id="info"></div><div id="pr"></div><div id="bar"><i></i></div><div id="cap" aria-live="polite"></div><div id="snd" aria-live="polite"></div></div>
<div id="read" class="lay"><div id="paper"></div></div>
<div id="card" class="lay"><h2></h2><p></p></div>
<div id="menu" class="lay on"><div class="box"><h1>Langsir</h1>
 <div id="pMain"><p>Lori baja L-7 tanpa jendela di Terowongan Karanglayung (1948). Rekam enam patok, patuhi sandi telepon, dan jangan pernah melihat keluar. Pakai headphone.</p>
  <button id="bCont" hidden>Lanjutkan</button><button id="bPlay">Masuk ke lori</button><button id="bHow">Cara bermain</button><button id="bSet">Pengaturan</button>
  <p class="warn">Berisi kejutan mendadak, klaustrofobia, dan bunyi keras. Semua lokasi dan tokoh karangan.</p><p class="warn" id="rec"></p></div>
 <div id="pHow" hidden><p>Arahkan pandangan ke tuas, telepon, katup, dan alat rekam di dalam lori. <b>Ketukan ganjil</b>: balas dengan palu (R) sama banyak. <b>Ketukan genap</b>: jangan dibalas. Saat <b>Yang Panjang</b> merayap di atap: netralkan gas, matikan lampu (F), dan diam.</p>
  <div class="keys"><span><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd></span><span>Bergerak di dalam lori</span><span>Mouse / klik tahan</span><span>Menoleh</span><kbd>E</kbd><span>Interaksi / tahan rekam &amp; pompa / gas maju</span><kbd>Q</kbd><span>Gas mundur (saat menatap tuas gas)</span><kbd>R</kbd><span>Pukul palu (cek sonar gema / balas ketukan)</span><kbd>F</kbd><span>Matikan / nyalakan lampu kabin</span><kbd>J</kbd><span>Baca papan instruksi &amp; peta rel</span><kbd>Esc</kbd><span>Jeda</span></div>
  <button data-back>Kembali</button></div>
 <div id="pSet" hidden></div></div></div>
<div id="pause" class="lay"><div class="box"><h1>Jeda</h1><div id="pPause"><button id="bRes">Lanjutkan</button><button id="bSet2">Pengaturan</button><button id="bQuit">Kembali ke menu</button></div><div id="pSet2" hidden></div></div></div>
<script>const GAME = { key: 'ls_', title: 'Langsir', away: 'Jangan buka pintu.' };</script>
<script src="engine.js"></script><script src="audio.js"></script><script src="shell.js"></script><script src="art.js"></script><script src="world.js"></script><script src="game.js"></script>
  ${BRIDGE_JS_TAG}
</body></html>`;

function injectBridgeTags(html) {
  if (!html.includes('warungindie-embed.css')) {
    if (html.includes('</head>')) {
      html = html.replace('</head>', `  ${BRIDGE_CSS_TAG}\n</head>`);
    } else if (/<body\b/i.test(html)) {
      html = html.replace(/<body\b/i, `  ${BRIDGE_CSS_TAG}\n$&`);
    } else {
      html = `${BRIDGE_CSS_TAG}\n${html}`;
    }
  }
  if (!html.includes('warungindie-bridge.js')) {
    if (html.includes('</body>')) {
      html = html.replace('</body>', `  ${BRIDGE_JS_TAG}\n</body>`);
    } else {
      html = `${html}\n  ${BRIDGE_JS_TAG}\n`;
    }
  }
  return html;
}

function writeFileSafe(destPath, content) {
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      fs.writeFileSync(destPath, content, 'utf8');
      return;
    } catch (err) {
      if (attempt === 5) throw err;
      sleepSync(150 * (attempt + 1));
    }
  }
}

function injectWarungIndieBridge(htmlPath) {
  const html = injectBridgeTags(fs.readFileSync(htmlPath, 'utf8'));
  writeFileSafe(htmlPath, html);
}

function copyWithBridge(srcPath, destPath) {
  const html = injectBridgeTags(fs.readFileSync(srcPath, 'utf8'));
  writeFileSafe(destPath, html);
}

const sleepBuf = new Int32Array(new SharedArrayBuffer(4));
function sleepSync(ms) {
  Atomics.wait(sleepBuf, 0, 0, ms);
}

function copyFileSafe(srcPath, destPath) {
  const srcStat = fs.statSync(srcPath);
  try {
    const destStat = fs.statSync(destPath);
    if (destStat.size === srcStat.size && Math.abs(destStat.mtimeMs - srcStat.mtimeMs) < 1000) {
      return;
    }
  } catch {
    // destination does not exist yet
  }
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      fs.copyFileSync(srcPath, destPath);
      try {
        fs.utimesSync(destPath, srcStat.atime, srcStat.mtime);
      } catch {
        // ignore timestamp sync failure
      }
      return;
    } catch {
      try {
        const data = fs.readFileSync(srcPath);
        fs.writeFileSync(destPath, data);
        try {
          fs.utimesSync(destPath, srcStat.atime, srcStat.mtime);
        } catch {
          // ignore
        }
        return;
      } catch (writeErr) {
        if (attempt === 5) throw writeErr;
        sleepSync(150 * (attempt + 1));
      }
    }
  }
}

const SKIP_DIR_NAMES = new Set(['tests', 'docs', 'voiceover', 'node_modules']);
const SKIP_FILE_EXTS = new Set(['.cjs', '.mjs', '.md', '.tsv']);
const SKIP_FILE_NAMES = new Set([
  'raga-satu-berkas.html',
  'Jakarta-Berdarah.html',
  'Jakarta-Berdarah-Ringan.html',
]);

function shouldSkipFile(name) {
  if (SKIP_FILE_NAMES.has(name)) return true;
  if (name.endsWith('-hp.html')) return true;
  const ext = path.extname(name).toLowerCase();
  return SKIP_FILE_EXTS.has(ext);
}

function pruneNonRuntime(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIR_NAMES.has(entry.name)) {
        fs.rmSync(full, { recursive: true, force: true });
      } else {
        pruneNonRuntime(full);
        // Hapus folder kosong (misalnya portable/ Jakarta Berdarah setelah file HTML portabelnya dibuang)
        if (entry.name === 'portable' && fs.readdirSync(full).length === 0) {
          fs.rmSync(full, { recursive: true, force: true });
        }
      }
    } else if (shouldSkipFile(entry.name)) {
      fs.rmSync(full, { force: true });
    }
  }
}

function copyRecursive(src, dest, depth = 0, skipDirs = []) {
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    if (entry.isDirectory() && (SKIP_DIR_NAMES.has(entry.name) || (depth === 0 && skipDirs.includes(entry.name)))) {
      continue;
    }
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(destPath, { recursive: true });
      copyRecursive(srcPath, destPath, depth + 1, skipDirs);
      if (entry.name === 'portable' && fs.readdirSync(destPath).length === 0) {
        fs.rmSync(destPath, { recursive: true, force: true });
      }
    } else if (shouldSkipFile(entry.name)) {
      continue;
    } else if (depth === 1 && entry.name === 'index.html') {
      copyWithBridge(srcPath, destPath);
    } else {
      copyFileSafe(srcPath, destPath);
    }
  }
}

// 1. Sync @GameHorror2 (18 games, skip tests folder)
const gh2Source = path.resolve(projectRoot, '..', 'GameHorror2');
const gh2Target = path.resolve(projectRoot, 'public', 'games', 'gamehorror2');
if (fs.existsSync(gh2Source)) {
  fs.mkdirSync(gh2Target, { recursive: true });
  const staleTests = path.join(gh2Target, 'tests');
  if (fs.existsSync(staleTests)) fs.rmSync(staleTests, { recursive: true, force: true });
  copyRecursive(gh2Source, gh2Target, 0, ['tests', 'node_modules']);
  pruneNonRuntime(gh2Target);
  console.log(`[sync-games] Synced @GameHorror2 (18 games) -> ${gh2Target}`);
} else {
  console.log(`[sync-games] Skipping @GameHorror2 (source not found, using committed build)`);
}

// 2. Sync Games Horror (utamakan build produksi dist/ dengan MP3 biner & hash cache-busting)
const gh1RootSource = path.resolve(projectRoot, '..', 'Games Horror');
const gh1DistSource = path.join(gh1RootSource, 'dist');
const gh1Source = fs.existsSync(gh1DistSource) ? gh1DistSource : gh1RootSource;
const gh1Target = path.resolve(projectRoot, 'public', 'games', 'games-horror');
const GH1_ROOT_SKIP_FILES = new Set([
  'index.html',
  'sw.js',
  'tempel-suara.html',
  'manifest.webmanifest',
  'favicon.png',
  'favicon.svg',
  'apple-touch-icon.png',
  '_headers',
  'robots.txt',
  'sitemap.xml',
]);
if (fs.existsSync(gh1Source)) {
  fs.mkdirSync(gh1Target, { recursive: true });
  const skipGh1 = ['reports', 'research_notes', 'dist', 'og'];
  for (const stale of ['dist', 'og']) {
    const p = path.join(gh1Target, stale);
    if (fs.existsSync(p)) fs.rmSync(p, { recursive: true, force: true });
  }
  for (const staleFile of GH1_ROOT_SKIP_FILES) {
    const p = path.join(gh1Target, staleFile);
    if (fs.existsSync(p)) fs.rmSync(p, { force: true });
  }
  for (const entry of fs.readdirSync(gh1Source, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('.') || skipGh1.includes(entry.name)) continue;
    const sub = path.join(gh1Source, entry.name);
    const hasEntry = fs.existsSync(path.join(sub, 'index.html')) || fs.existsSync(path.join(sub, 'game.js'));
    if (!hasEntry) {
      skipGh1.push(entry.name);
      const staleDir = path.join(gh1Target, entry.name);
      if (fs.existsSync(staleDir)) fs.rmSync(staleDir, { recursive: true, force: true });
    }
  }
  copyRecursive(gh1Source, gh1Target, 0, skipGh1);
  for (const staleFile of GH1_ROOT_SKIP_FILES) {
    const p = path.join(gh1Target, staleFile);
    if (fs.existsSync(p)) fs.rmSync(p, { force: true });
  }
  // Cegah warung.js mendaftarkan ../sw.js saat berjalan di dalam iframe WarungIndie (hindari bug redirect 308 SW)
  const warungJsPath = path.join(gh1Target, 'warung.js');
  if (fs.existsSync(warungJsPath)) {
    const rawWarung = fs.readFileSync(warungJsPath, 'utf8');
    const safeWarung = rawWarung.replace(
      /navigator\.serviceWorker\.register\([^\n]+;/g,
      '/* SW dinonaktifkan di dalam host WarungIndie */'
    );
    if (safeWarung !== rawWarung) fs.writeFileSync(warungJsPath, safeWarung, 'utf8');
  }
  pruneNonRuntime(gh1Target);
  // Ensure Langsir has its full runnable index.html wrapper
  const langsirIndex = path.join(gh1Target, 'langsir', 'index.html');
  if (fs.existsSync(path.join(gh1Target, 'langsir', 'game.js')) && !fs.existsSync(langsirIndex)) {
    fs.writeFileSync(langsirIndex, LANGSIR_INDEX_HTML, 'utf8');
  }
  const syncedCount = fs.readdirSync(gh1Target, { withFileTypes: true }).filter((e) => e.isDirectory()).length;
  console.log(`[sync-games] Synced Games Horror (${syncedCount} ready games from ${gh1Source === gh1DistSource ? 'dist/' : 'root'}) -> ${gh1Target}`);
} else {
  console.log(`[sync-games] Skipping Games Horror (source not found, using committed build)`);
}

// Mesin Games Horror mendengarkan `resize` sebelum kanvasnya siap, jadi mengubah ukuran jendela
// saat memuat memicu TypeError. Dipasang di sini supaya tetap ada setelah game disalin ulang.
function guardEarlyFit(gamesDir) {
  if (!fs.existsSync(gamesDir)) return;
  for (const entry of fs.readdirSync(gamesDir, { withFileTypes: true })) {
    const enginePath = path.join(gamesDir, entry.name, 'engine.js');
    if (!entry.isDirectory() || !fs.existsSync(enginePath)) continue;
    const code = fs.readFileSync(enginePath, 'utf8');
    const fixed = code.replace(
      /(\n  function fit\(\) \{)(\r?\n)(?!    if \(!canvas\) return;)/,
      '$1$2    if (!canvas) return;$2'
    );
    if (fixed !== code) writeFileSafe(enginePath, fixed);
  }
}
guardEarlyFit(gh1Target);

// 2b. Sync game standalone di folder D:\SENJUSTUDIO (Sky-Train Nomad, Archipelago Wild GP, Age of War 3D & 2D HD, dll.)
const SENJU_STANDALONE_GAMES = [
  {
    id: 'sky-train-nomad',
    sourceDir: '2D New Games',
    distSubdir: 'dist',
    rewriteRootPaths: false,
  },
  {
    id: 'archipelago-wild-gp',
    sourceDir: 'Animal Racing Game',
    distSubdir: 'dist',
    rewriteRootPaths: true,
  },
  {
    id: 'age-of-war-chronicles',
    sourceDir: 'War of The Worlds/age-of-war-3d',
    distSubdir: 'dist',
    rewriteRootPaths: false,
  },
  {
    id: 'age-of-war-chronicles-2d',
    sourceDir: 'War of The Worlds/age-of-war-2d',
    distSubdir: 'dist',
    rewriteRootPaths: false,
  },
];

// 2c. Sync Kampung Apes Universe (Gang Gara-Gara — 11 game komik dari ComicStyle/studio/export/Gang-Gara-Gara)
const KAMPUNG_APES_GAMES = [
  { id: 'rantang-goyang', singleFile: 'v3/index.html' },
  { id: 'sebelum-apes' },
  { id: 'cekrek' },
  { id: 'saksi-warung' },
  { id: 'silat-sambil-ngantar' },
  { id: 'warung-jam-dua-belas' },
  { id: 'pulang-duluan' },
  { id: 'masih-muat' },
  { id: 'pak-rt-tolong' },
  { id: 'pindahan-kos' },
  { id: 'salah-urutan' },
];

function copyKampungApesRuntime(srcDir, destDir, liveSrcDir, rel = '') {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const relPath = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      copyKampungApesRuntime(
        srcPath,
        path.join(destDir, entry.name),
        liveSrcDir ? path.join(liveSrcDir, entry.name) : null,
        relPath
      );
      continue;
    }
    if (relPath === 'index.html' || relPath === 'media-only.html') {
      continue;
    }
    const targetName = relPath === 'web.html' ? 'index.html' : entry.name;
    let chosenSrc = srcPath;
    if (liveSrcDir) {
      const liveCandidate = path.join(liveSrcDir, targetName);
      if (fs.existsSync(liveCandidate) && fs.statSync(liveCandidate).mtimeMs > fs.statSync(srcPath).mtimeMs) {
        chosenSrc = liveCandidate;
      }
    }
    copyFileSafe(chosenSrc, path.join(destDir, targetName));
  }
}

function stripNestedServiceWorker(rootDir, gameId = '') {
  const swPath = path.join(rootDir, 'sw.js');
  if (
    gameId === 'age-of-war-chronicles' &&
    fs.existsSync(swPath) &&
    fs.readFileSync(swPath, 'utf8').includes('aow3d-assets-')
  ) {
    // Preserve V40+ binary-only GLB/audio cache SW for Age of War Chronicles (never intercepts HTML navigation).
    return;
  }
  const htmlPath = path.join(rootDir, 'index.html');
  if (fs.existsSync(htmlPath)) {
    const raw = fs.readFileSync(htmlPath, 'utf8');
    const fixed = raw.replace(
      /navigator\.serviceWorker\s*\.register\([\s\S]*?\)/g,
      'Promise.resolve()'
    );
    if (fixed !== raw) writeFileSafe(htmlPath, fixed);
  }
  // Write a self-destructing cleanup SW so any returning browser/phone stuck on a legacy
  // nested game SW (e.g. aow3d-studio-v1) immediately replaces it, clears its old caches,
  // unregisters itself, and reloads the fresh V28 production bundle!
  const killerSw = `/* WarungIndie Cleanup SW — evicts legacy nested game caches & unregisters itself. */
self.addEventListener('install', () => {
  self.skipWaiting();
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const keys = await caches.keys();
        await Promise.all(
          keys
            .filter((k) => /^(aow3d-|aow2d-|archipelago-|stn-)/i.test(k))
            .map((k) => caches.delete(k))
        );
      } catch {}
      try {
        await self.registration.unregister();
      } catch {}
      try {
        const clients = await self.clients.matchAll({ type: 'window' });
        for (const c of clients) {
          c.navigate(c.url).catch(() => {});
        }
      } catch {}
    })()
  );
});
`;
  writeFileSafe(swPath, killerSw);
}

function rewriteCopiedRelativePaths(rootDir) {
  const htmlPath = path.join(rootDir, 'index.html');
  if (fs.existsSync(htmlPath)) {
    const raw = fs.readFileSync(htmlPath, 'utf8');
    const fixed = raw.replace(
      /(["'])\/(assets|audio|manifest\.json|icon-512\.(?:svg|png))/g,
      '$1./$2'
    );
    if (fixed !== raw) writeFileSafe(htmlPath, fixed);
  }
  const assetsDir = path.join(rootDir, 'assets');
  if (fs.existsSync(assetsDir)) {
    for (const entry of fs.readdirSync(assetsDir, { withFileTypes: true })) {
      if (!entry.isFile() || !entry.name.endsWith('.js')) continue;
      const jsPath = path.join(assetsDir, entry.name);
      const raw = fs.readFileSync(jsPath, 'utf8');
      const fixed = raw
        .replace(/function\(([a-zA-Z_$][\w$]*)\)\{return"\/"\+\1\}/g, 'function($1){return"./"+$1}')
        .replace(/new URL\((["'])\/assets\//g, 'new URL($1./')
        .replace(/(['"`])\/audio\//g, '$1./audio/');
      if (fixed !== raw) writeFileSafe(jsPath, fixed);
    }
  }
  const manifestPath = path.join(rootDir, 'audio', 'manifest.json');
  if (fs.existsSync(manifestPath)) {
    const raw = fs.readFileSync(manifestPath, 'utf8');
    const fixed = raw.replace(/"\/audio\//g, '"./audio/');
    if (fixed !== raw) writeFileSafe(manifestPath, fixed);
  }
}

const senjuTargetRoot = path.resolve(projectRoot, 'public', 'games', 'senjustudio');
let senjuSynced = 0;
for (const entry of SENJU_STANDALONE_GAMES) {
  const srcBase = path.resolve(projectRoot, '..', entry.sourceDir);
  const srcRoot = entry.singleHtml ? srcBase : path.join(srcBase, entry.distSubdir);
  if (!fs.existsSync(path.join(srcRoot, 'index.html'))) continue;
  const destDir = path.join(senjuTargetRoot, entry.id);
  fs.rmSync(destDir, { recursive: true, force: true });
  fs.mkdirSync(destDir, { recursive: true });
  if (entry.singleHtml) {
    copyFileSafe(path.join(srcRoot, 'index.html'), path.join(destDir, 'index.html'));
  } else {
    copyRecursive(srcRoot, destDir, 0);
  }
  // Ikut salin aset baru di public/assets/ (mis. model .glb yg baru disimpan setelah vite build terakhir)
  const srcPublicAssets = path.join(srcBase, 'public', 'assets');
  if (fs.existsSync(srcPublicAssets)) {
    const destAssets = path.join(destDir, 'assets');
    fs.mkdirSync(destAssets, { recursive: true });
    copyRecursive(srcPublicAssets, destAssets, 2);
  }
  if (entry.rewriteRootPaths) {
    rewriteCopiedRelativePaths(destDir);
  }
  // Fix CSS custom property relative url() set from JS (resolved relative to /assets/*.css -> avoid /assets/assets/)
  const jsAssetsDir = path.join(destDir, 'assets');
  if (fs.existsSync(jsAssetsDir)) {
    const htmlPath = path.join(destDir, 'index.html');
    for (const f of fs.readdirSync(jsAssetsDir, { withFileTypes: true })) {
      if (!f.isFile() || !f.name.endsWith('.js')) continue;
      const jsPath = path.join(jsAssetsDir, f.name);
      const raw = fs.readFileSync(jsPath, 'utf8');
      const fixed = raw.replace(
        /setProperty\(\s*(["']--[^"']+["'])\s*,\s*(["'])url\((['"]?)\.\/assets\/([^'")]+)\3\)\2\s*\)/g,
        'setProperty($1,$2url($3./$4$3)$2)'
      );
      if (fixed !== raw) {
        writeFileSafe(jsPath, fixed);
        if (fs.existsSync(htmlPath)) {
          const htmlRaw = fs.readFileSync(htmlPath, 'utf8');
          const escaped = f.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const htmlPatched = htmlRaw.replace(
            new RegExp(`(\\.\\/assets\\/${escaped})(["'])`, 'g'),
            '$1?v=wi1$2'
          );
          if (htmlPatched !== htmlRaw) writeFileSafe(htmlPath, htmlPatched);
        }
      }
    }
  }
  stripNestedServiceWorker(destDir, entry.id);
  injectWarungIndieBridge(path.join(destDir, 'index.html'));
  pruneNonRuntime(destDir);
  senjuSynced++;
}
if (senjuSynced > 0) {
  console.log(`[sync-games] Synced Senju Studio standalone (${senjuSynced} games) -> ${senjuTargetRoot}`);
}

const comicStyleRoot = path.resolve(projectRoot, '..', 'ComicStyle');
const kampungApesRoot = path.join(comicStyleRoot, 'studio', 'export', 'Gang-Gara-Gara');
let kampungSynced = 0;
if (fs.existsSync(kampungApesRoot)) {
  for (const entry of KAMPUNG_APES_GAMES) {
    const srcDir = path.join(kampungApesRoot, entry.id);
    if (!fs.existsSync(srcDir)) continue;
    const liveDir = path.join(comicStyleRoot, entry.id);
    const destDir = path.join(senjuTargetRoot, entry.id);
    fs.rmSync(destDir, { recursive: true, force: true });
    fs.mkdirSync(destDir, { recursive: true });
    if (entry.singleFile) {
      let srcHtml = path.join(srcDir, entry.singleFile);
      const liveHtml = path.join(liveDir, entry.singleFile);
      if (fs.existsSync(liveHtml) && (!fs.existsSync(srcHtml) || fs.statSync(liveHtml).mtimeMs > fs.statSync(srcHtml).mtimeMs)) {
        srcHtml = liveHtml;
      }
      if (!fs.existsSync(srcHtml)) continue;
      copyFileSafe(srcHtml, path.join(destDir, 'index.html'));
    } else {
      if (!fs.existsSync(path.join(srcDir, 'web.html'))) continue;
      copyKampungApesRuntime(srcDir, destDir, fs.existsSync(liveDir) ? liveDir : null);
    }
    stripNestedServiceWorker(destDir);
    injectWarungIndieBridge(path.join(destDir, 'index.html'));
    kampungSynced++;
  }
}
if (kampungSynced > 0) {
  console.log(`[sync-games] Synced Kampung Apes Universe (${kampungSynced} games) -> ${senjuTargetRoot}`);
}

// 3. Sync GamesHorror3 (dijalankan manual: npm run sync-gh3)
// Sengaja tidak ikut `npm run build`: folder sumbernya masih dikerjakan, jadi yang dirilis
// adalah salinan beku di public/games/gameshorror3 yang sudah diuji.
// Untuk menambah game: masukkan ke daftar ini setelah game itu selesai. `from` = folder siap main.
const GH3_GAMES = [
  { id: 'kandang-13', from: 'kandang-13' },
  { id: 'jangan-bergerak', from: 'jangan-bergerak' },
  { id: 'kiriman', from: 'kiriman/dist' },
  { id: 'air-hitam', from: 'air-hitam' },
  { id: 'jangan-padam', from: 'jangan-padam' },
  { id: 'hitung', from: 'hitung/dist' },
  { id: 'genggam', from: 'genggam/dist' },
  { id: '8-detik', from: '8-detik/dist' },
];

/** Berkas lokal yang dirujuk index.html tetapi tidak ada di folder game. */
function missingLocalRefs(dir) {
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  return [...html.matchAll(/<(?:script|link|img)\b[^>]*?\b(?:src|href)="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((ref) => !/^(?:[a-z]+:|\/\/|#)/i.test(ref))
    .filter((ref) => !fs.existsSync(path.join(dir, ref.split(/[?#]/)[0])));
}

if (process.argv.includes('--gh3')) {
  const gh3Source = path.resolve(projectRoot, '..', 'GamesHorror3');
  const gh3Target = path.resolve(projectRoot, 'public', 'games', 'gameshorror3');
  for (const game of GH3_GAMES) {
    const src = path.join(gh3Source, game.from);
    if (!fs.existsSync(path.join(src, 'index.html'))) {
      throw new Error(`[sync-games] ${game.id}: index.html tidak ada di ${src}`);
    }
    const missing = missingLocalRefs(src);
    if (missing.length > 0) {
      throw new Error(`[sync-games] ${game.id}: berkas belum lengkap (${missing.join(', ')})`);
    }
    const dest = path.join(gh3Target, game.id);
    fs.rmSync(dest, { recursive: true, force: true });
    fs.mkdirSync(dest, { recursive: true });
    copyRecursive(src, dest);
    injectWarungIndieBridge(path.join(dest, 'index.html'));
    console.log(`[sync-games] Synced GamesHorror3/${game.id} -> ${dest}`);
  }
}
