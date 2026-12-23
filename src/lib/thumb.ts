/** Sampul kecil untuk kartu dan daftar. Dibuat saat build (vite.config.ts); mode dev memakai gambar asli. */
export const thumb = (src: string) =>
  import.meta.env.DEV ? src : src.replace(/^\/art\/(.+)\.jpg$/, '/art/kecil/$1.webp');
