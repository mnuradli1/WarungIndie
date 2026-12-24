import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outDir = path.resolve(__dirname, '..', 'public', 'screenshots');
fs.mkdirSync(outDir, { recursive: true });

const CHROME_PATH = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const BASE = 'http://localhost:5173';
const PORT = 9231;

const ONLY_NEW = process.argv.includes('--new-only');
const ONLY_GH6 = process.argv.includes('--gh6');
const ONLY_BATCH7 = process.argv.includes('--batch7');
const ONLY_EP1718 = process.argv.includes('--ep1718');

const EP1718_TARGETS = [
  { id: 'taman-satwa-kalang', url: `${BASE}/games/gamehorror2/17-taman-satwa-kalang/index.html`, startSel: '#card button.primary, #card button', postSel: '#film button', w: 1280, h: 720 },
  { id: 'jakarta-berdarah', url: `${BASE}/games/gamehorror2/18-jakarta-berdarah/index.html`, startSel: '#start', postSel: '#skip', w: 1280, h: 720 },
];

const BATCH7_TARGETS = [
  { id: 'jamuan', url: `${BASE}/games/games-horror/jamuan/index.html`, startSel: '#bBaru', postSel: '#bSurat', w: 1280, h: 720, skipCards: false },
  { id: 'raga', url: `${BASE}/games/games-horror/raga/index.html`, startSel: '#bPlay', w: 1280, h: 720, skipCards: true },
  { id: 'sketsa', url: `${BASE}/games/games-horror/sketsa/index.html`, startSel: '#bPlay', w: 1280, h: 720, skipCards: true },
  { id: 'lingkaran-lilin-coop', url: `${BASE}/games/gamehorror2/13-lingkaran-lilin-coop/index.html`, startSel: '#btn-start, button.primary, button', w: 960, h: 540 },
  { id: 'alas-roban-0100', url: `${BASE}/games/gamehorror2/14-alas-roban-0100/index.html`, startSel: '#btn-start, button.primary, button', w: 960, h: 540 },
  { id: 'angkringan-0200', url: `${BASE}/games/gamehorror2/15-angkringan-0200/index.html`, startSel: '#btn-start, button.primary, button', w: 960, h: 540 },
  { id: 'petak-umpet-boneka', url: `${BASE}/games/gamehorror2/16-petak-umpet-boneka/index.html`, startSel: '#btn-start, button.primary, button', w: 960, h: 540 },
];

const GH6_TARGETS = [
  { id: 'dalang-terakhir', url: `${BASE}/games/games-horror/dalang-terakhir/index.html`, startSel: '#bPlay', w: 1280, h: 720, skipCards: true },
  { id: 'foto-arwah', url: `${BASE}/games/games-horror/foto-arwah/index.html`, startSel: '#bPlay', w: 1280, h: 720, skipCards: true },
  { id: 'grup-keluarga', url: `${BASE}/games/games-horror/grup-keluarga/index.html`, startSel: '#bPlay', w: 960, h: 540, skipCards: false },
  { id: 'pabrik-gula', url: `${BASE}/games/games-horror/pabrik-gula/index.html`, startSel: '#bPlay', w: 1280, h: 720, skipCards: true },
  { id: 'ruang-pantau', url: `${BASE}/games/games-horror/ruang-pantau/index.html`, startSel: '#bPlay', w: 1280, h: 720, skipCards: true },
  { id: 'sumur-tua', url: `${BASE}/games/games-horror/sumur-tua/index.html`, startSel: '#bPlay', w: 1280, h: 720, skipCards: true },
];

const NEW_TARGETS = [
  { id: 'gema-bunker-belanda', url: `${BASE}/games/gamehorror2/07-gema-bunker-belanda/index.html`, startSel: '#btn-start', w: 960, h: 540 },
  { id: 'sightjack-bangsal-13', url: `${BASE}/games/gamehorror2/08-sightjack-bangsal-13/index.html`, startSel: '#btn-start', w: 960, h: 540 },
  { id: 'shift-kamar-jenazah', url: `${BASE}/games/gamehorror2/09-shift-kamar-jenazah/index.html`, startSel: '#btn-start', w: 960, h: 540 },
  { id: 'meja-jelangkung-lilin', url: `${BASE}/games/gamehorror2/10-meja-jelangkung-lilin/index.html`, startSel: '#btn-start', w: 960, h: 540 },
  { id: 'kereta-terakhir-06', url: `${BASE}/games/gamehorror2/11-kereta-terakhir-06/index.html`, startSel: '#btn-start', w: 960, h: 540 },
  { id: 'siaran-996fm-malam', url: `${BASE}/games/gamehorror2/12-siaran-996fm-malam/index.html`, startSel: '#btn-start', w: 960, h: 540 },
];

const ALL_TARGETS = [
  { id: 'kamar-07-ketindihan', url: `${BASE}/games/gamehorror2/01-kamar-07-ketindihan/index.html`, startSel: '#btn-start', extraSel: '[data-mode="kamar"], #btn-mode-kamar', w: 960, h: 540 },
  { id: 'kosan-meteran-mati', url: `${BASE}/games/gamehorror2/02-kosan-meteran-mati/index.html`, startSel: '#btn-start', w: 960, h: 540 },
  { id: 'hp-hilang-kamar-07', url: `${BASE}/games/gamehorror2/03-hp-hilang-kamar-07/index.html`, startSel: '#btn-power-on', w: 960, h: 540 },
  { id: 'cctv-pos-ronda', url: `${BASE}/games/gamehorror2/04-cctv-pos-ronda/index.html`, startSel: '#btn-start', extraSel: '[data-cam="1"]', w: 960, h: 540 },
  { id: 'gang-buntu-0200', url: `${BASE}/games/gamehorror2/05-gang-buntu-0200/index.html`, startSel: '#btn-start', w: 960, h: 540 },
  { id: 'ketindihan-0230', url: `${BASE}/games/gamehorror2/06-ketindihan-0230/index.html`, startSel: '#btn-start', w: 960, h: 540 },
  ...NEW_TARGETS,
  { id: 'kampung-kosong', url: `${BASE}/games/games-horror/kampung-kosong/index.html`, startSel: '#bPlay', w: 1280, h: 720, skipCards: true },
  { id: 'langsir', url: `${BASE}/games/games-horror/langsir/index.html`, startSel: '#bPlay', w: 1280, h: 720, skipCards: true },
  { id: 'malam-ketujuh', url: `${BASE}/games/games-horror/malam-ketujuh/index.html`, startSel: '#bPlay', w: 1280, h: 720, skipCards: true },
  { id: 'pos-ronda', url: `${BASE}/games/games-horror/pos-ronda/index.html`, startSel: '#bPlay', w: 1280, h: 720, skipCards: true },
];

const TARGETS = ONLY_EP1718 ? EP1718_TARGETS : ONLY_BATCH7 ? BATCH7_TARGETS : ONLY_GH6 ? GH6_TARGETS : ONLY_NEW ? NEW_TARGETS : [...ALL_TARGETS, ...GH6_TARGETS, ...BATCH7_TARGETS, ...EP1718_TARGETS];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.ready = new Promise((resolve, reject) => {
      this.ws.onopen = resolve;
      this.ws.onerror = reject;
    });
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    };
  }
  async send(method, params = {}) {
    await this.ready;
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() {
    try { this.ws.close(); } catch {}
  }
}

async function run() {
  const userDataDir = path.resolve(outDir, '..', '.tmp-chrome-snap2');
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}

  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${userDataDir}`,
    '--disable-gpu-sandbox',
    '--autoplay-policy=no-user-gesture-required',
    '--mute-audio',
    'about:blank'
  ], { stdio: 'ignore' });

  let targetsJson = null;
  for (let i = 0; i < 30; i++) {
    await sleep(300);
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json`);
      targetsJson = await res.json();
      if (targetsJson && targetsJson.length > 0) break;
    } catch {}
  }
  if (!targetsJson) throw new Error('Failed to connect to headless Chrome CDP');

  const pageTarget = targetsJson.find((t) => t.type === 'page');
  const cdp = new CDPClient(pageTarget.webSocketDebuggerUrl);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');

  for (const t of TARGETS) {
    console.log(`[snap] Capturing ${t.id}...`);
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: t.w,
      height: t.h,
      deviceScaleFactor: 1,
      mobile: false,
    });

    await cdp.send('Page.navigate', { url: t.url });
    await sleep(1300);

    const shot1 = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 84 });
    fs.writeFileSync(path.join(outDir, `${t.id}-1.jpg`), Buffer.from(shot1.data, 'base64'));

    await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const btn = document.querySelector(${JSON.stringify(t.startSel)});
        if (btn) btn.click();
        return !!btn;
      })()`,
    });
    await sleep(1400);

    if (t.postSel) {
      await cdp.send('Runtime.evaluate', {
        expression: `(() => {
          const btn = document.querySelector(${JSON.stringify(t.postSel)});
          if (btn) btn.click();
        })()`,
      });
      await sleep(1500);
    }

    if (t.skipCards) {
      for (let c = 0; c < 5; c++) {
        await cdp.send('Runtime.evaluate', {
          expression: `(() => {
            if (typeof mode !== 'undefined' && mode === 'card' && typeof nextCard === 'function') nextCard();
          })()`,
        });
        await sleep(300);
      }
      await sleep(800);
    }

    const shot2 = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 84 });
    fs.writeFileSync(path.join(outDir, `${t.id}-2.jpg`), Buffer.from(shot2.data, 'base64'));

    if (t.extraSel) {
      await cdp.send('Runtime.evaluate', {
        expression: `(() => {
          const btn = document.querySelector(${JSON.stringify(t.extraSel)});
          if (btn) btn.click();
        })()`,
      });
      await sleep(800);
      const shot3 = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 84 });
      fs.writeFileSync(path.join(outDir, `${t.id}-3.jpg`), Buffer.from(shot3.data, 'base64'));
    }
  }

  cdp.close();
  chrome.kill();
  await sleep(600);
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  console.log('[snap] Done!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
