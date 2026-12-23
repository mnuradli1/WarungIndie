import type { Game } from '../types/game';

/**
 * Nama halaman ("#store", "#game/<slug>", "#library", ...) dipakai untuk rute dan analitik.
 * Alamat halaman game adalah /g/<slug>/ supaya bisa dibaca mesin pencari dan pratinjau tautan;
 * tautan lama /#game/<slug> tetap dikenali. Dasbor pengelola ("#analytics") ada di /admin/.
 */
export function pageFromUrl(): string {
  const { hash, pathname } = window.location;
  if (hash) return hash;
  if (/^\/admin\/?$/.test(pathname)) return '#analytics';
  const slug = pathname.match(/^\/g\/([^/]+)\/?$/)?.[1];
  return slug ? `#game/${slug}` : '#store';
}

export function urlForPage(page: string): string {
  if (page.startsWith('#game/')) return `/g/${page.slice('#game/'.length)}/`;
  if (page === '#analytics') return '/admin/';
  return page === '#store' ? '/' : `/${page}`;
}

export const HOME_TITLE = 'WarungIndie: game indie Indonesia, main langsung di browser';

export const gamePageTitle = (g: Pick<Game, 'title' | 'genres'>) =>
  `${g.title}: game ${g.genres.includes('Horor') ? 'horor ' : ''}gratis di browser | WarungIndie`;
