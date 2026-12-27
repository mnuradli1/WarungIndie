import type { Game } from '../types/game.ts';
import { findCollectionBySlug } from './collections.ts';

/**
 * Nama halaman ("#store", "#game/<slug>", "#koleksi/<slug>", "#library", ...) dipakai untuk rute dan analitik.
 * Alamat halaman game adalah /g/<slug>/ dan koleksi di /koleksi/<slug>/ supaya bisa dibaca mesin pencari;
 * tautan lama /#game/<slug> tetap dikenali. Dasbor pengelola ("#analytics") ada di /admin/.
 */
export function pageFromUrl(): string {
  const { hash, pathname } = window.location;
  if (hash) return hash;
  if (/^\/admin\/?$/.test(pathname)) return '#analytics';
  const col = pathname.match(/^\/koleksi\/([^/]+)\/?$/)?.[1];
  if (col && findCollectionBySlug(col)) return `#koleksi/${col}`;
  const slug = pathname.match(/^\/g\/([^/]+)\/?$/)?.[1];
  return slug ? `#game/${slug}` : '#store';
}

export function urlForPage(page: string): string {
  if (page.startsWith('#game/')) return `/g/${page.slice('#game/'.length)}/`;
  if (page.startsWith('#koleksi/')) return `/koleksi/${page.slice('#koleksi/'.length)}/`;
  if (page === '#analytics') return '/admin/';
  return page === '#store' ? '/' : `/${page}`;
}

export const HOME_TITLE = 'WarungIndie: game indie Indonesia, main langsung di browser';

export const gamePageTitle = (g: Pick<Game, 'title' | 'genres'>) =>
  `${g.title}: game ${g.genres.includes('Horor') ? 'horor ' : ''}gratis di browser | WarungIndie`;

export const collectionPageTitle = (title: string) => `${title} | WarungIndie`;
