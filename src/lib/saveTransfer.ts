import type { LibraryEntry } from '../types/game';

const PREFIX = 'WI1:';
const STORE_KEY = 'warungindie_store_v7';
const REACTIONS_KEY = 'warungindie_reactions_v1';
const STREAK_KEY = 'warungindie_streak_v1';

/** Prefix kunci localStorage milik game-game di WarungIndie yang aman ikut dipindahkan. */
const GAME_SAVE_PREFIXES = [
  'archipelago_wild_gp_',
  'aow_chronicles_',
  'kalang.',
  'jb_',
  'kk_',
  'ls_',
  'mk_',
  'm7_',
  'pr_',
  'dt_',
  'fa_',
  'mm_',
  'mg_',
  'rp_',
  'st_',
  'jamuan_',
  'raga_',
  'sk1_',
  'sk_',
  'kiriman.',
  'hitung.',
  '8detik.',
  'kamar07_',
  'kosan02_',
  'hp_hilang_',
  'pos_ronda_',
  'gang_buntu_',
  'ketindihan_',
  'gema_bunker_',
  'sightjack_',
  'kamar_jenazah_',
  'meja_jelangkung_',
  'kereta_06_',
  'siaran_996fm_',
  'lingkaran_lilin_',
  'alas_roban_',
  'angkringan_',
  'petak_umpet_',
];

interface SaveBundle {
  v: 1;
  exportedAt: string;
  store: string | null;
  reactions: string | null;
  streak?: string | null;
  games: Record<string, string>;
}

interface StoredProgress {
  wishlist?: string[];
  pinnedGames?: string[];
  library?: Record<string, LibraryEntry>;
  unlockedAchievements?: Record<string, string>;
}

interface StoredStreak {
  current?: number;
  best?: number;
  lastCompletedDay?: string | null;
}

function toBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function fromBase64Utf8(b64: string): string {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function collectBundle(): { bundle: SaveBundle; gameSaveCount: number } {
  const games: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key) continue;
    if (!GAME_SAVE_PREFIXES.some((p) => key.startsWith(p))) continue;
    const val = localStorage.getItem(key);
    // Lewati data foto base64 raksasa agar bundel tetap ringkas (< 60 KB per kunci)
    if (val !== null && val.length <= 45_000) {
      games[key] = val;
    }
  }
  const bundle: SaveBundle = {
    v: 1,
    exportedAt: new Date().toISOString(),
    store: localStorage.getItem(STORE_KEY),
    reactions: localStorage.getItem(REACTIONS_KEY),
    streak: localStorage.getItem(STREAK_KEY),
    games,
  };
  return { bundle, gameSaveCount: Object.keys(games).length };
}

export function buildCloudBundleJson(): string {
  const { bundle } = collectBundle();
  let raw = JSON.stringify(bundle);
  // Jika melebihi batas server (~240 KB), simpan progres akun & game utama saja tanpa save game terbesar
  if (raw.length > 240_000) {
    const entries = Object.entries(bundle.games).sort((a, b) => a[1].length - b[1].length);
    const trimmed: Record<string, string> = {};
    let budget = 220_000 - (bundle.store?.length ?? 0) - (bundle.reactions?.length ?? 0);
    for (const [k, v] of entries) {
      if (k.length + v.length + 8 <= budget) {
        trimmed[k] = v;
        budget -= k.length + v.length + 8;
      }
    }
    raw = JSON.stringify({ ...bundle, games: trimmed });
  }
  return raw;
}

function safeParse<T>(raw: string | null | undefined): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/**
 * Menggabungkan progres cloud dengan progres lokal tanpa menghilangkan capaian atau waktu main
 * yang lebih tinggi di salah satu perangkat.
 */
export function mergeCloudBundleJson(rawJson: string): { ok: true; gameSaveCount: number } | { ok: false } {
  const cloud = safeParse<Partial<SaveBundle>>(rawJson);
  if (!cloud || cloud.v !== 1) return { ok: false };

  // 1. Gabungkan store (wishlist, library, unlockedAchievements)
  const localStore = safeParse<StoredProgress>(localStorage.getItem(STORE_KEY)) ?? {};
  const cloudStore = safeParse<StoredProgress>(cloud.store) ?? {};

  const mergedWishlist = Array.from(
    new Set([...(localStore.wishlist ?? []), ...(cloudStore.wishlist ?? [])])
  );
  const mergedPinned = Array.from(
    new Set([...(localStore.pinnedGames ?? []), ...(cloudStore.pinnedGames ?? [])])
  ).slice(0, 8);

  const mergedLibrary: Record<string, LibraryEntry> = { ...(cloudStore.library ?? {}) };
  for (const [id, entry] of Object.entries(localStore.library ?? {})) {
    const existing = mergedLibrary[id];
    if (!existing) {
      mergedLibrary[id] = entry;
    } else {
      const lastPlayedAt =
        (entry.lastPlayedAt ?? '') >= (existing.lastPlayedAt ?? '')
          ? entry.lastPlayedAt
          : existing.lastPlayedAt;
      mergedLibrary[id] = {
        ...existing,
        ...entry,
        playtimeSeconds: Math.max(entry.playtimeSeconds ?? 0, existing.playtimeSeconds ?? 0),
        lastPlayedAt,
        ownedEdition:
          entry.ownedEdition === 'supporter-paid' || existing.ownedEdition === 'supporter-paid'
            ? 'supporter-paid'
            : 'web-free',
      };
    }
  }

  const mergedAchievements: Record<string, string> = {
    ...(cloudStore.unlockedAchievements ?? {}),
    ...(localStore.unlockedAchievements ?? {}),
  };

  localStorage.setItem(
    STORE_KEY,
    JSON.stringify({
      wishlist: mergedWishlist,
      pinnedGames: mergedPinned,
      library: mergedLibrary,
      unlockedAchievements: mergedAchievements,
    })
  );

  // 2. Gabungkan reaksi lokal
  const localReact =
    safeParse<Record<string, { like?: boolean; scare?: boolean }>>(
      localStorage.getItem(REACTIONS_KEY)
    ) ?? {};
  const cloudReact =
    safeParse<Record<string, { like?: boolean; scare?: boolean }>>(cloud.reactions) ?? {};
  const mergedReact: Record<string, { like?: boolean; scare?: boolean }> = { ...cloudReact };
  for (const [gid, r] of Object.entries(localReact)) {
    mergedReact[gid] = {
      like: Boolean(mergedReact[gid]?.like || r?.like),
      scare: Boolean(mergedReact[gid]?.scare || r?.scare),
    };
  }
  localStorage.setItem(REACTIONS_KEY, JSON.stringify(mergedReact));

  // 3. Gabungkan streak (ambil yang terbaik & hari terakhir paling baru)
  const localStreak = safeParse<StoredStreak>(localStorage.getItem(STREAK_KEY)) ?? {};
  const cloudStreak = safeParse<StoredStreak>(cloud.streak) ?? {};
  const latestDay =
    (localStreak.lastCompletedDay ?? '') >= (cloudStreak.lastCompletedDay ?? '')
      ? localStreak.lastCompletedDay ?? null
      : cloudStreak.lastCompletedDay ?? null;
  const mergedStreak = {
    current:
      latestDay === localStreak.lastCompletedDay
        ? Math.max(localStreak.current ?? 0, latestDay === cloudStreak.lastCompletedDay ? cloudStreak.current ?? 0 : 0)
        : cloudStreak.current ?? 0,
    best: Math.max(localStreak.best ?? 0, cloudStreak.best ?? 0),
    lastCompletedDay: latestDay,
  };
  localStorage.setItem(STREAK_KEY, JSON.stringify(mergedStreak));

  // 4. Gabungkan simpanan game individual (isi yang belum ada di perangkat ini atau lebih lengkap)
  let count = 0;
  if (cloud.games && typeof cloud.games === 'object') {
    for (const [key, val] of Object.entries(cloud.games)) {
      if (typeof val !== 'string') continue;
      if (!GAME_SAVE_PREFIXES.some((p) => key.startsWith(p))) continue;
      const existing = localStorage.getItem(key);
      if (existing === null || val.length > existing.length) {
        localStorage.setItem(key, val);
      }
      count++;
    }
  }
  return { ok: true, gameSaveCount: count };
}

export function exportProgressCode(): { code: string; gameSaveCount: number } {
  const { bundle, gameSaveCount } = collectBundle();
  return {
    code: PREFIX + toBase64Utf8(JSON.stringify(bundle)),
    gameSaveCount,
  };
}

export function importProgressCode(
  raw: string
): { ok: true; gameSaveCount: number } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed.startsWith(PREFIX)) {
    return { ok: false, error: 'Kode tidak valid. Harus diawali "WI1:".' };
  }
  try {
    const decoded = JSON.parse(fromBase64Utf8(trimmed.slice(PREFIX.length))) as Partial<SaveBundle>;
    if (decoded.v !== 1 || typeof decoded.games !== 'object' || !decoded.games) {
      return { ok: false, error: 'Format kode simpanan tidak dikenali.' };
    }
    if (typeof decoded.store === 'string') {
      JSON.parse(decoded.store);
      localStorage.setItem(STORE_KEY, decoded.store);
    }
    if (typeof decoded.reactions === 'string') {
      JSON.parse(decoded.reactions);
      localStorage.setItem(REACTIONS_KEY, decoded.reactions);
    }
    if (typeof decoded.streak === 'string') {
      JSON.parse(decoded.streak);
      localStorage.setItem(STREAK_KEY, decoded.streak);
    }
    let count = 0;
    for (const [key, val] of Object.entries(decoded.games)) {
      if (typeof val !== 'string') continue;
      if (!GAME_SAVE_PREFIXES.some((p) => key.startsWith(p))) continue;
      localStorage.setItem(key, val);
      count++;
    }
    return { ok: true, gameSaveCount: count };
  } catch {
    return { ok: false, error: 'Kode rusak atau terpotong. Salin ulang seluruh kodenya lalu coba lagi.' };
  }
}
