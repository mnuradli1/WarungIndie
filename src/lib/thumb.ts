/**
 * Peta gambar JPG ke WebP hasil build vite.config.ts.
 * Saat `vite dev`, file asli tetap dipakai; di produksi memakai WebP yang jauh lebih hemat kuota.
 */
export function thumb(src: string): string {
  if (import.meta.env.DEV) return src;
  return src.replace(/^\/art\/([^/]+)\.jpg$/, '/art/kecil/$1.webp');
}

export function webpImg(src: string): string {
  if (import.meta.env.DEV) return src;
  if (/^\/art\/[^/]+\.jpg$/.test(src)) {
    return src.replace(/^\/art\/([^/]+)\.jpg$/, '/art/webp/$1.webp');
  }
  if (/^\/screenshots\/[^/]+\.jpg$/.test(src)) {
    return src.replace(/^\/screenshots\/([^/]+)\.jpg$/, '/screenshots/webp/$1.webp');
  }
  return src;
}
