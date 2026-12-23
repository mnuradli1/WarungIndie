import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const sourceDir = path.resolve(projectRoot, '..', 'GameHorror2');
const targetDir = path.resolve(projectRoot, 'public', 'games', 'gamehorror2');

const BRIDGE_CSS_TAG = '<link rel="stylesheet" href="../../warungindie-embed.css" />';
const BRIDGE_JS_TAG = '<script defer src="../../warungindie-bridge.js"></script>';

if (!fs.existsSync(sourceDir)) {
  console.warn(`[sync-games] Source directory not found: ${sourceDir}`);
  process.exit(0);
}

fs.mkdirSync(targetDir, { recursive: true });

function injectWarungIndieBridge(htmlPath) {
  let html = fs.readFileSync(htmlPath, 'utf8');
  if (!html.includes('warungindie-embed.css')) {
    html = html.replace('</head>', `  ${BRIDGE_CSS_TAG}\n</head>`);
  }
  if (!html.includes('warungindie-bridge.js')) {
    html = html.replace('</body>', `  ${BRIDGE_JS_TAG}\n</body>`);
  }
  fs.writeFileSync(htmlPath, html, 'utf8');
}

function copyRecursive(src, dest, depth = 0) {
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(destPath, { recursive: true });
      copyRecursive(srcPath, destPath, depth + 1);
    } else {
      fs.copyFileSync(srcPath, destPath);
      if (depth === 1 && entry.name === 'index.html') {
        injectWarungIndieBridge(destPath);
      }
    }
  }
}

copyRecursive(sourceDir, targetDir);
console.log(`[sync-games] Synced @GameHorror2 + injected WarungIndie Bridge SDK -> ${targetDir}`);
